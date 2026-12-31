// Writes the Android animated vector drawable for the opening splash. It follows
// the look of design/LinkRide prototype.png: blue, three dots and big type.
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

// The dots from the loading screen pop in, then the name rises under them.
const dot = (x, colour, start) => {
  const size = t => pop(seg(t, start, start + 0.22));
  return group(
    {translateX: x, translateY: 372, ...sized(size)},
    fill(circle(0, 0, 18), colour),
  );
};
const rising = (text, y, size, start) => {
  const up = t => 1 - Math.pow(1 - seg(t, start, start + 0.25), 3);
  return group(
    {translateY: t => 24 * (1 - up(t))},
    fill(words(195, y, text, size), WHITE, {fillAlpha: up}),
  );
};

write('loader_open', {width: 390, height: 844, ms: 1600}, [
  fill(rect(0, 0, 390, 844), BLUE),
  dot(147, LIME, 0),
  dot(195, PINK, 0.1),
  dot(243, ORANGE, 0.2),
  rising('LinkRide', 468, 58, 0.3),
  rising('Campus, shared.', 512, 24, 0.45),
]);
