// Writes the Android animated vector drawables for the LinkRide loaders.
// The scenes are the ones in LinkRide-documents/loading-concepts.html, redrawn
// as vectors because a drawable cannot be made from a GIF.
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
const INK = '#14120F';
const PAPER = '#F5F3EE';

const TAU = Math.PI * 2;
const clamp = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pop = x =>
  x === 0 ? 0 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const mix = (a, b, x) => a + (b - a) * x;
const num = v => +v.toFixed(3);

// ---------- Shapes, as path data ----------

const circle = (cx, cy, r) =>
  `M${cx + r},${cy}A${r},${r} 0 1 1 ${cx - r},${cy}` +
  `A${r},${r} 0 1 1 ${cx + r},${cy}Z`;
const ellipse = (cx, cy, rx, ry) =>
  `M${cx + rx},${cy}A${rx},${ry} 0 1 1 ${cx - rx},${cy}` +
  `A${rx},${ry} 0 1 1 ${cx + rx},${cy}Z`;
const rect = (x, y, w, h, r = 0) =>
  r
    ? `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}` +
      `a${r},${r} 0 0 1 ${-r},${r}h${2 * r - w}a${r},${r} 0 0 1 ${-r},${-r}` +
      `v${2 * r - h}a${r},${r} 0 0 1 ${r},${-r}Z`
    : `M${x},${y}h${w}v${h}h${-w}Z`;
const onRing = (cx, cy, r, deg) => [
  cx + Math.cos((deg * Math.PI) / 180) * r,
  cy + Math.sin((deg * Math.PI) / 180) * r,
];

const font = name =>
  opentype.loadSync(path.join(root, 'assets/fonts', `${name}.ttf`));
const display = font('BricolageGrotesque-ExtraBold');
const sans = font('Inter-Regular');

// Words centred on x, sitting on the baseline y.
const words = (x, y, text, size, face = display, spacing = 0) => {
  const options = {letterSpacing: spacing / size};
  const width = face.getAdvanceWidth(text, size, options) - spacing;
  return face.getPath(text, x - width / 2, y, size, options).toPathData(2);
};

// Where you are after a share p of the way along a path made of M, C and S.
const sampler = d => {
  const points = [];
  let at;
  let control;
  for (const [, command, rest] of d.matchAll(/([MCSQ])([^MCSQ]+)/g)) {
    const n = rest
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (command === 'M') {
      at = n;
      points.push(at);
      continue;
    }
    const size = command === 'C' ? 6 : 4;
    for (let i = 0; i < n.length; i += size) {
      const v = n.slice(i, i + size);
      const first =
        command === 'C'
          ? [v[0], v[1]]
          : [2 * at[0] - control[0], 2 * at[1] - control[1]];
      const second = command === 'C' ? [v[2], v[3]] : [v[0], v[1]];
      const end = v.slice(-2);
      for (let k = 1; k <= 200; k++) {
        const u = k / 200;
        points.push(
          [0, 1].map(
            j =>
              (1 - u) ** 3 * at[j] +
              3 * (1 - u) ** 2 * u * first[j] +
              3 * (1 - u) * u * u * second[j] +
              u ** 3 * end[j],
          ),
        );
      }
      control = second;
      at = end;
    }
  }
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  return p => {
    const target = clamp(p) * lengths[lengths.length - 1];
    const i = lengths.findIndex(length => length >= target);
    return points[Math.max(0, i)];
  };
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
const outlined = (d, colour, width, props) =>
  shape(d, {
    fillColor: colour,
    strokeColor: INK,
    strokeWidth: width,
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

const screen = {width: 390, height: 844};

// A smiling rider. `open` is 0 while they blink.
const face = (colour, r, open = 1) => {
  const eye = dx => [
    group(
      {translateX: dx, translateY: -r * 0.12, ...sized(open)},
      fill(circle(0, 0, 2.6), INK),
    ),
    typeof open === 'function' &&
      group(
        sized(t => 1 - open(t), {translateX: dx, translateY: -r * 0.12}),
        stroke('M-3,0h6', INK, 2.6),
      ),
  ];
  return [
    outlined(circle(0, 0, r), colour, 3),
    ...eye(-r * 0.32),
    ...eye(r * 0.32),
    stroke(
      `M${-r * 0.38},${r * 0.25}Q0,${r * 0.62} ${r * 0.38},${r * 0.25}`,
      INK,
      2.6,
    ),
  ];
};

// ---------- Opening the app: one lime line ----------

const WIGGLE =
  'M-30 640 C 90 640 60 470 170 480 S 330 620 320 500 ' +
  'S 60 420 90 320 S 250 250 195 360';
const LOGO =
  'M195 400 C 150 330 70 340 70 400 S 150 470 195 400 ' +
  'S 320 330 320 400 S 240 470 195 400';

const openLine = () => {
  const head = t => ease(seg(t, 0, 0.34));
  const tail = t => ease(seg(t, 0.18, 0.42));
  const drawn = t => ease(seg(t, 0.36, 0.64));
  const tip = sampler(WIGGLE);
  const people = t => pop(seg(t, 0.62, 0.72));
  const shown = t => seg(t, 0.64, 0.74);
  const line = (d, start, end, width) =>
    stroke(d, LIME, width, {
      trimPathStart: start,
      trimPathEnd: end,
      strokeAlpha: t => (value(end, t) - value(start, t) > 0.001 ? 1 : 0),
    });
  const value = (v, t) => (typeof v === 'function' ? v(t) : v);

  return [
    fill(rect(0, 0, 390, 844), INK),
    line(WIGGLE, tail, head, 16),
    group(
      {
        translateX: t => tip(head(t))[0],
        translateY: t => tip(head(t))[1],
        ...sized(t => (t < 0.39 ? 1 + Math.sin(t * 90) * 0.2 : 0)),
      },
      fill(circle(0, 0, 15), LIME),
    ),
    line(LOGO, 0, drawn, 22),
    group(sized(people, {translateX: 122, translateY: 400}), face(PINK, 24)),
    group(sized(people, {translateX: 268, translateY: 400}), face(ORANGE, 24)),
    group(
      {translateY: t => (1 - ease(shown(t))) * 24},
      fill(words(195, 550, 'LinkRide', 52), PAPER, {fillAlpha: shown}),
      fill(words(195, 586, 'your college, one car', 17, sans), '#B9B5AC', {
        fillAlpha: shown,
      }),
    ),
  ];
};

// ---------- Loading: the LinkRide spinner ----------

// A stretch of route that reaches ahead and catches up, four times a loop.
const arcAt = t => {
  const u = t * 4;
  const p = u % 1;
  const head = ease(seg(p, 0, 0.55)) * 0.7;
  const tail = ease(seg(p, 0.45, 1)) * 0.7;
  const start = t * 1.2 + Math.floor(u) * 0.7 + tail;
  return {from: start * 360 - 90, sweep: (0.06 + head - tail) * 360};
};
const from = t => arcAt(t).from;
const sweep = t => arcAt(t).sweep;
const front = t => from(t) + sweep(t);

// The part of a ring that starts `skip` of the way into the arc.
const arc = (cx, cy, r, width, colour, skip = 0, props = {}) =>
  group(
    {pivotX: cx, pivotY: cy, rotation: t => from(t) + sweep(t) * skip},
    stroke(circle(cx, cy, r), colour, width, {
      trimPathEnd: t => (sweep(t) * (1 - skip)) / 360,
      ...props,
    }),
  );

const loading = () => {
  const cx = 195;
  const cy = 340;
  const r = 122;
  const captions = [
    'Linking you up',
    'Finding your people',
    'Saving you a seat',
    'Warming the engine',
  ];

  const ripples = [0, 1, 2].map(i => {
    const p = t => (t * 4 + i / 3) % 1;
    const size = t => (r + 20 + p(t) * 90) / (r + 20);
    return group(
      {pivotX: cx, pivotY: cy, ...sized(size)},
      stroke(circle(cx, cy, r + 20), LIME, t => 2 / size(t), {
        strokeAlpha: t => (1 - p(t)) * 0.22,
      }),
    );
  });

  const dashes = Array.from({length: 24}, (_, i) => {
    const [x1, y1] = onRing(cx, cy, r, i * 15);
    const [x2, y2] = onRing(cx, cy, r, i * 15 + 6);
    return `M${num(x1)},${num(y1)}A${r},${r} 0 0 1 ${num(x2)},${num(y2)}`;
  }).join('');

  const riders = [
    {deg: 30, colour: PINK, phase: 0},
    {deg: 210, colour: ORANGE, phase: 0.5},
  ].map(rider => {
    const behind = t => (((front(t) - rider.deg) % 360) + 360) % 360;
    const size = t =>
      behind(t) < sweep(t) + 8 ? 0 : clamp((behind(t) - sweep(t) - 8) / 30);
    return {...rider, behind, size, aboard: t => (size(t) === 0 ? 1 : 0)};
  });

  const waiting = riders.map(({deg, colour, phase, behind, size}) => {
    const [x, y] = onRing(cx, cy, r, deg);
    const near = t => behind(t) < 70;
    const p = t => clamp(behind(t) / 70);
    const hop = t => Math.max(0, Math.sin(TAU * (t * 10 + phase))) * 8;
    const ring = t => (near(t) ? (14 + p(t) * 26) / 14 : 0);
    // A burst where the rider was just picked up.
    const burst = [
      group(
        {translateX: x, translateY: y, ...sized(ring)},
        stroke(circle(0, 0, 14), colour, t =>
          near(t) ? (5 * (1 - p(t))) / ring(t) : 0,
        ),
      ),
      ...[0, 1, 2, 3, 4, 5].map(k => {
        const at = t => onRing(x, y, 22 + p(t) * 28, k * 60 + 30);
        return group(
          {
            translateX: t => at(t)[0],
            translateY: t => at(t)[1],
            ...sized(t => (near(t) ? 1 - p(t) : 0)),
          },
          fill(circle(0, 0, 4), colour),
        );
      }),
    ];
    const open = t => ((t * 5 + phase) % 1 < 0.05 ? 0 : 1);
    return group(
      {},
      burst,
      group(
        {
          translateX: x,
          translateY: y + 19,
          scaleX: t => (size(t) ? (13 - hop(t) * 0.5) / 13 : 0),
          scaleY: t => (size(t) ? 1 : 0),
        },
        fill(ellipse(0, 0, 13, 4), '#000000', {fillAlpha: 0.5}),
      ),
      group(
        sized(t => pop(size(t)), {translateX: x, translateY: t => y - hop(t)}),
        face(colour, 19, open),
      ),
    );
  });

  const crowd = t => riders.reduce((n, rider) => n + rider.aboard(t), 0);
  const beam = {
    ...shape('M34,-13L92,-34L92,34L34,13Z', {}),
    gradient: `          <aapt:attr name="android:fillColor">
            <gradient android:type="linear" android:startX="34"
                android:startY="0" android:endX="92" android:endY="0"
                android:startColor="#8CD6FF3D" android:endColor="#00D6FF3D" />
          </aapt:attr>`,
  };
  const car = group(
    {pivotX: cx, pivotY: cy, rotation: t => front(t) + 90},
    group(
      {translateX: cx, translateY: cy - r, ...sized(t => 1 + crowd(t) * 0.05)},
      beam,
      [
        [-23, -25],
        [13, -25],
        [-23, 17],
        [13, 17],
      ].map(([x, y]) =>
        shape(rect(x, y, 14, 8, 3), {
          fillColor: '#000000',
          strokeColor: '#6B665E',
          strokeWidth: 1.5,
        }),
      ),
      outlined(rect(-36, -21, 72, 42, 17), PAPER, 3.5),
      outlined('M9,-16Q23,-13 23,0Q23,13 9,16Z', '#9BD7FF', 2.5),
      outlined('M-19,-15Q-27,0 -19,15Z', '#9BD7FF', 2.5),
      fill(rect(-18, -16, 26, 32, 7), '#FFFFFF'),
      fill(rect(31, -15, 5, 8, 2) + rect(31, 7, 5, 8, 2), LIME),
      fill(rect(-36, -14, 4, 8, 2) + rect(-36, 6, 4, 8, 2), ORANGE),
      // Who is in the car: one sits in the middle, two sit side by side.
      riders.map((rider, i) =>
        group(
          sized(rider.aboard, {
            translateX: -5,
            translateY: t => (crowd(t) === 2 ? i * 16 - 8 : 0),
          }),
          outlined(circle(0, 0, 7), rider.colour, 2.5),
        ),
      ),
    ),
  );

  const spark = sampler(LOGO);
  const beat = t => 0.5 * (1 + Math.max(0, Math.sin(TAU * t * 8)) * 0.05);
  const mark = group(
    {translateX: cx, translateY: cy, ...sized(beat)},
    group(
      {translateX: -195, translateY: -400},
      stroke(LOGO, LIME, 28),
      group(
        {
          translateX: t => spark((t * 6) % 1)[0],
          translateY: t => spark((t * 6) % 1)[1],
        },
        fill(circle(0, 0, 17), PAPER),
      ),
    ),
  );

  const caption = captions.map((text, i) => {
    const q = t => (t * 4) % 1;
    const shown = t =>
      Math.floor(t * 4) % 4 === i
        ? ease(seg(q(t), 0, 0.14)) * (1 - ease(seg(q(t), 0.86, 1)))
        : 0;
    return group(
      {translateY: t => (q(t) < 0.5 ? 16 : -16) * (1 - shown(t))},
      fill(words(195, 548, text, 30), PAPER, {fillAlpha: shown}),
    );
  });

  return [
    fill(rect(0, 0, 390, 844), INK),
    ripples,
    stroke(circle(cx, cy, r), '#2A2723', 42),
    stroke(dashes, '#6B665E', 3, {strokeLineCap: 'butt'}),
    // The route fades in from its tail to the car.
    Array.from({length: 10}, (_, i) =>
      arc(cx, cy, r, 10 + i * 0.8, LIME, i / 10, {
        strokeAlpha: 0.12 + i * 0.02,
      }),
    ),
    arc(cx, cy, r, 7, LIME, 0.45),
    waiting,
    car,
    mark,
    caption,
  ];
};

// The small spinner for buttons: two people joined by a route.
const spinner = () => {
  const person = (angle, colour) =>
    group(
      {pivotX: 20, pivotY: 20, rotation: angle},
      fill(circle(34, 20, 4.25), colour),
    );
  return [
    stroke(circle(20, 20, 14), '#808080', 5, {strokeAlpha: 0.3}),
    arc(20, 20, 14, 5, BLUE),
    person(from, PINK),
    person(front, ORANGE),
  ];
};

// The splash plays the line once and stays on the logo. It runs faster than the
// concept so that nobody waits long for the app.
write('loader_open', {...screen, ms: 2400, to: 0.74}, openLine());
write('loader_loading', {...screen, ms: 5600, loop: true}, loading());
write(
  'loader_spinner',
  {width: 40, height: 40, ms: 5600, loop: true},
  spinner(),
);
