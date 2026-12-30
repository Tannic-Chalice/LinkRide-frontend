// Figma exports put web-only attributes (style="display: block") on the root
// <svg>, which React Native does not support. Strip them at build time.
module.exports = {
  svgoConfig: {
    plugins: [
      {
        name: 'preset-default',
        params: {overrides: {removeViewBox: false}},
      },
      {name: 'removeAttrs', params: {attrs: 'svg:(style|overflow)'}},
    ],
  },
};
