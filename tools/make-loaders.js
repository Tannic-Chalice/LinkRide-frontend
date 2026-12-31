// Writes the Android animated vector drawable for the opening splash. It follows
// the look of design/LinkRide prototype.png, blue and big type, and draws the
// road of the app icon (see tools/make-icons.py).
//
//   npm install --no-save opentype.js@1.3.4
//   node tools/make-loaders.js
//
// opentype.js turns the words into paths, using the app's own fonts.

const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');

const root = path.join(__dirname, '..', 'android/app/src/main');
const out = path.join(root, 'res/drawable');

const BLUE = '#2431F5';
const LIME = '#D6FF3D';
const ORANGE = '#FF5B22';
const PINK = '#FF86C8';
const WHITE = '#FFFFFF';
const INK = '#14120F';

const clamp = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const pop = x =>
  x === 0 ? 0 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const mix = (a, b, x) => a + (b - a) * x;
const num = v => +v.toFixed(3);

// ---------- Shapes, as path data ----------

const circle = (cx, cy, r) =>
  `M${cx + r},${cy}A${r},${r} 0 1 1 ${cx - r},${cy}` +
  `A${r},${r} 0 1 1 ${cx + r},${cy}Z`;
const rect = (x, y, w, h) => `M${x},${y}h${w}v${h}h${-w}Z`;

const font = name =>
  opentype.loadSync(path.join(root, 'assets/fonts', `${name}.ttf`));
const display = font('BricolageGrotesque-ExtraBold');

// Words centred on x, sitting on the baseline y.
const words = (x, y, text, size, face = display, spacing = 0) => {
  const options = {letterSpacing: spacing / size};
  const width = face.getAdvanceWidth(text, size, options) - spacing;
  return face.getPath(text, x - width / 2, y, size, options).toPathData(2);
};

// ---------- The drawing ----------
// A group or a path. Any value that is a function of t (0 to 1 through the
// scene) gets animated.

const group = (props, ...children) => ({
  tag: 'group',
  props,
  children: children.flat().filter(Boolean),
});
const shape = (d, props) => ({tag: 'path', d, props});
const fill = (d, colour, props) => shape(d, {fillColor: colour, ...props});
const stroke = (d, colour, width, props) =>
  shape(d, {
    strokeColor: colour,
    strokeWidth: width,
    strokeLineCap: 'round',
    strokeLineJoin: 'round',
    ...props,
  });
// Hidden things are shrunk to nothing, as a group cannot fade.
const sized = (size, props = {}) => ({scaleX: size, scaleY: size, ...props});

// How far a value may stray before it needs another keyframe.
const tolerance = property =>
  /Alpha|trim|scale/.test(property) ? 0.004 : 0.15;

// Drops the samples that a straight line between their neighbours already says.
const thin = (values, limit, from = 0, to = values.length - 1) => {
  let worst = 0;
  let index = 0;
  for (let i = from + 1; i < to; i++) {
    const line = mix(values[from], values[to], (i - from) / (to - from));
    const gap = Math.abs(values[i] - line);
    if (gap > worst) {
      worst = gap;
      index = i;
    }
  }
  return worst > limit
    ? [
        ...thin(values, limit, from, index).slice(0, -1),
        ...thin(values, limit, index, to),
      ]
    : [from, to];
};

// `ms` is how long it plays. `from` and `to` pick the part of the scene, and
// `loop` says whether it starts again.
const write = (name, {width, height, ms, from = 0, to = 1, loop}, nodes) => {
  const samples = Math.round((ms / 1000) * 60);
  const targets = [];
  let count = 0;

  const draw = (node, indent) => {
    const id = `n${count++}`;
    const holders = [];
    const attributes = [];
    for (const [property, value] of Object.entries(node.props)) {
      if (typeof value !== 'function') {
        attributes.push([property, value]);
        continue;
      }
      const values = Array.from({length: samples + 1}, (_, i) =>
        num(value(mix(from, to, i / samples))),
      );
      attributes.push([property, values[0]]);
      if (values.every(v => v === values[0])) {
        continue;
      }
      const frames = thin(values, tolerance(property)).map(
        i =>
          `          <keyframe android:fraction="${num(i / samples)}" ` +
          `android:value="${values[i]}" />`,
      );
      holders.push(
        `        <propertyValuesHolder android:propertyName="${property}" ` +
          `android:valueType="floatType">\n${frames.join('\n')}\n` +
          '        </propertyValuesHolder>',
      );
    }
    if (holders.length) {
      attributes.unshift(['name', id]);
      targets.push(
        `  <target android:name="${id}">\n` +
          '    <aapt:attr name="android:animation">\n' +
          `      <objectAnimator android:duration="${ms}" ` +
          'android:interpolator="@android:anim/linear_interpolator"' +
          `${loop ? ' android:repeatCount="-1"' : ''}>\n` +
          `${holders.join('\n')}\n` +
          '      </objectAnimator>\n    </aapt:attr>\n  </target>',
      );
    }
    if (node.d) {
      attributes.push(['pathData', node.d]);
    }
    const {gradient} = node;
    const head =
      `${indent}<${node.tag}` +
      attributes.map(([k, v]) => ` android:${k}="${v}"`).join('');
    if (node.tag === 'group') {
      const inside = node.children.map(c => draw(c, `${indent}  `)).join('\n');
      return `${head}>\n${inside}\n${indent}</group>`;
    }
    return gradient ? `${head}>\n${gradient}\n${indent}</path>` : `${head} />`;
  };

  const body = nodes
    .flat()
    .filter(Boolean)
    .map(node => draw(node, '        '))
    .join('\n');
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<!-- Made by tools/make-loaders.js. Change that, not this. -->
<animated-vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt">
  <aapt:attr name="android:drawable">
    <vector android:width="${width}dp" android:height="${height}dp"
        android:viewportWidth="${width}" android:viewportHeight="${height}">
${body}
    </vector>
  </aapt:attr>
${targets.join('\n')}
</animated-vector>
`;
  fs.writeFileSync(path.join(out, `${name}.xml`), xml);
};

// ---------- Opening the app ----------
// The icon's tile pops in, the road draws itself behind a lime dot, the dot
// bursts as it arrives, and the name rises under it.

const out3 = t => 1 - Math.pow(1 - t, 3);

const rising = (text, y, size, start) => {
  const up = t => out3(seg(t, start, start + 0.18));
  return group(
    {translateY: t => 24 * (1 - up(t))},
    fill(words(195, y, text, size), WHITE, {fillAlpha: up}),
  );
};

// The icon, on the icon's own 512 x 512 square.
const TILE =
  'M112,16H416A96,96 0 0 1 496,112V400A96,96 0 0 1 416,496H112' +
  'A96,96 0 0 1 16,400V112A96,96 0 0 1 112,16Z';
const ROAD = 'M150,116V326C150,414 270,414 270,326V250';
const ARM = 'M270,286C270,222 312,196 370,204';
// How big the square is on screen, and where its middle is.
const SIZE = 220;
const MIDDLE = {x: 195, y: 330};
const toScreen = SIZE / 512;

// Points along the two strokes, so that the dot can lead the drawing.
const curve = (a, b, c, d) =>
  Array.from({length: 101}, (_, i) => {
    const t = i / 100;
    const u = 1 - t;
    return [0, 1].map(
      k =>
        u * u * u * a[k] +
        3 * u * u * t * b[k] +
        3 * u * t * t * c[k] +
        t * t * t * d[k],
    );
  });
const down = (from, to) => curve(from, from, to, to);
const roadPoints = [
  ...down([150, 116], [150, 326]),
  ...curve([150, 326], [150, 414], [270, 414], [270, 326]),
  ...down([270, 326], [270, 250]),
];
const armPoints = curve([270, 286], [270, 222], [312, 196], [370, 204]);

// The point a fraction of the way along, measured by distance.
const along = points => {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const [px, py] = points[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(x - px, y - py));
  }
  const total = lengths[lengths.length - 1];
  return fraction => {
    const i = lengths.findIndex(length => length >= fraction * total - 1e-9);
    return points[Math.max(0, i)];
  };
};
const onRoad = along(roadPoints);
const onArm = along(armPoints);

const ease = x =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const drawn = t => ease(seg(t, 0.18, 0.5));
const branched = t => out3(seg(t, 0.5, 0.62));
const ARRIVED = 0.62;

const road = (d, progress, from) =>
  stroke(d, INK, 60, {
    trimPathEnd: progress,
    // A round end would show as a dot before the line has started.
    strokeAlpha: t => (t > from ? 1 : 0),
  });

const stopAt = (colour, radius, size, x, y) =>
  group(
    {translateX: x, translateY: y, ...sized(size)},
    fill(circle(0, 0, radius), colour),
  );

const lead = t => (t < 0.5 ? onRoad(drawn(t)) : onArm(branched(t)));

const icon = group(
  {
    translateX: MIDDLE.x,
    translateY: MIDDLE.y,
    ...sized(t => pop(seg(t, 0, 0.2))),
  },
  group(
    {
      translateX: -SIZE / 2,
      translateY: -SIZE / 2,
      scaleX: num(toScreen),
      scaleY: num(toScreen),
    },
    fill(TILE, ORANGE),
    road(ROAD, drawn, 0.18),
    road(ARM, branched, 0.5),
    stopAt(WHITE, 24, t => pop(seg(t, 0.1, 0.24)), 150, 116),
    // The rider: leads the road, then swells as it arrives.
    stopAt(
      LIME,
      28,
      t =>
        pop(seg(t, 0.14, 0.24)) *
        (1 + 0.5 * Math.sin(Math.PI * seg(t, ARRIVED, 0.76))),
      t => lead(t)[0],
      t => lead(t)[1],
    ),
  ),
);

// Dots that fly out from where the rider arrives.
const end = {
  x: MIDDLE.x + (370 - 256) * toScreen,
  y: MIDDLE.y + (204 - 256) * toScreen,
};
const burst = [LIME, PINK, WHITE, LIME, PINK, WHITE].map((colour, i) => {
  const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
  const time = t => seg(t, ARRIVED, 0.86);
  return group(
    {
      translateX: t => end.x + Math.cos(angle) * 92 * out3(time(t)),
      translateY: t => end.y + Math.sin(angle) * 92 * out3(time(t)),
      ...sized(t => Math.sin(Math.PI * time(t))),
    },
    fill(circle(0, 0, 9), colour),
  );
});

write('loader_open', {width: 390, height: 844, ms: 2200}, [
  fill(rect(0, 0, 390, 844), BLUE),
  icon,
  burst,
  rising('LinkRide', 524, 58, 0.6),
  rising('Campus, shared.', 568, 24, 0.7),
]);
