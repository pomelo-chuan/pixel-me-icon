import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadAndValidateIcons } from './core/validate.mjs';
import { encodeLoopsToBytes, loopsToSvgPath, mergeRects, pixelsToLoops } from './core/contour.mjs';
import { androidDrawables } from './generators/android.mjs';
import { iconifyCollections } from './generators/iconify.mjs';
import { validateIconSVG } from './core/iconify-svg.mjs';
import { designMetadata } from './generators/metadata.mjs';
import { swiftGlyphs } from './generators/swift.mjs';
import { generatePreviewSite } from './preview/generate.mjs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const compiled = loadAndValidateIcons().map(icon => {
  const loops = pixelsToLoops(icon.pixels);
  return {
    ...icon,
    path: loopsToSvgPath(loops),
    rects: mergeRects(icon.pixels),
    bytes: encodeLoopsToBytes(loops),
  };
});

// Finish all conversions and format checks before touching tracked artifacts.
const json = data => JSON.stringify(data, null, 2) + '\n';
const files = new Map();
const collections = iconifyCollections(compiled, pkg);
for (const [style, collection] of Object.entries(collections)) {
  files.set(join('dist/iconify', `${style}.json`), json(collection));
  for (const [name, { body }] of Object.entries(collection.icons)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">${body}</svg>\n`;
    try {
      validateIconSVG(svg);
    } catch (cause) {
      throw new Error(`${collection.prefix}:${name}: ${cause.message}`, { cause });
    }
    files.set(join('dist/svg', style, `${name}.svg`), svg);
  }
}
for (const [name, xml] of androidDrawables(compiled)) {
  files.set(join('dist/android/res/drawable', name), xml);
}
files.set('dist/meta/icons.json', json(designMetadata(compiled, pkg.version)));
files.set('src/swift/Generated/PixelMeIconGlyph.swift', swiftGlyphs(compiled));

// Preserve timestamps for unchanged resources and Swift incremental builds.
let changed = 0;
for (const [file, content] of files) {
  try {
    if (readFileSync(file, 'utf8') === content) continue;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  changed++;
}

// Prune removed drawables and legacy directories without touching other files.
const drawables = 'dist/android/res/drawable';
for (const name of readdirSync(drawables)) {
  const file = join(drawables, name);
  if (/^(?:pi_(?:pixel|smooth)|pixel_me_icon(?:_smooth)?)_.*\.xml$/.test(name) && !files.has(file)) rmSync(file);
}
for (const style of Object.keys(collections)) {
  const dir = join('dist/svg', style);
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (name.endsWith('.svg') && !files.has(file)) rmSync(file);
  }
}
for (const legacy of ['web', 'svg-smooth', 'sprite']) {
  rmSync(join('dist', legacy), { recursive: true, force: true });
}

generatePreviewSite();
console.log(`✓ Built ${compiled.length} icons in both styles (${changed} of ${files.size} artifacts updated).`);
