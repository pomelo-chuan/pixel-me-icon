// Share one local Iconify registry between Tailwind's CSS and JS plugin loaders.
const { addDynamicIconSelectors } = require('@iconify/tailwind');
const pixel = require('../dist/iconify/pixel.json');
const smooth = require('../dist/iconify/smooth.json');

module.exports = addDynamicIconSelectors({
  iconSets: { [pixel.prefix]: pixel, [smooth.prefix]: smooth },
});
