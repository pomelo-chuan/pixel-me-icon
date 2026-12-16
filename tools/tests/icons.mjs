import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadAndValidateIcons } from '../core/validate.mjs';
import { encodeLoopsToBytes, loopsToSvgPath, pixelsToLoops } from '../core/contour.mjs';
import { compileSmoothIcon, parsePathToCommands } from '../core/smooth.mjs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { subset } from '../subset.mjs';
import { validateIconSet } from '@iconify/utils/lib/icon-set/validate';
import { validateIconSVG } from '../core/iconify-svg.mjs';

const icons = loadAndValidateIcons();
const require = createRequire(import.meta.url);

/**
 * Evaluate both even-odd and non-zero winding numbers for orthogonal loops
 * at half-integer pixel center (px + 0.5, py + 0.5).
 * Because all edges lie on integer coordinates, horizontal ray y = py + 0.5
 * NEVER touches a vertex — making ray-casting 100% exact!
 */
function sampleLoops(loops, px, py) {
  const cx = px + 0.5;
  const cy = py + 0.5;
  let crossings = 0;
  let winding = 0;

  for (const pts of loops) {
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      // Only vertical edges can cross horizontal ray y = cy
      if (x1 !== x2) continue;
      if (x1 <= cx) continue; // Ray goes to +infinity in X
      if (y1 < cy && y2 > cy) {
        crossings++;
        winding++;
      } else if (y2 < cy && y1 > cy) {
        crossings++;
        winding--;
      }
    }
  }

  return {
    evenOdd: (crossings & 1) === 1,
    nonZero: winding !== 0,
  };
}

test('src/icons/*.json group fields are the single source of category membership', () => {
  const byGroup = new Map();
  for (const icon of icons) {
    assert.match(icon.group, /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/, `${icon.name}: invalid group`);
    const list = byGroup.get(icon.group) ?? [];
    list.push(icon.name);
    byGroup.set(icon.group, list);
  }
  assert.ok(byGroup.size > 0, 'expected at least one group');

  const meta = JSON.parse(readFileSync('dist/meta/icons.json', 'utf8'));
  const pixel = require('@pixel-me/icon/iconify/pixel.json');
  const smooth = require('@pixel-me/icon/iconify/smooth.json');

  assert.equal(Object.keys(pixel.categories).length, byGroup.size);
  assert.equal(Object.keys(smooth.categories).length, byGroup.size);
  for (const [group, names] of byGroup) {
    assert.deepEqual([...pixel.categories[group]].sort(), [...names].sort(), `pixel category mismatch: ${group}`);
    assert.deepEqual([...smooth.categories[group]].sort(), [...names].sort(), `smooth category mismatch: ${group}`);
    for (const name of names) {
      assert.equal(meta.icons[name].group, group, `metadata group mismatch: ${name}`);
    }
  }
});

test('orthogonal contour tracing matches original 16x16 pixels 100% under both even-odd and non-zero rules', () => {
  for (const icon of icons) {
    const loops = pixelsToLoops(icon.pixels);
    assert.ok(loops.length >= 1, `${icon.name}: expected at least 1 loop`);

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const expected = icon.pixels[y][x] === '#';
        const { evenOdd, nonZero } = sampleLoops(loops, x, y);
        assert.equal(evenOdd, expected, `${icon.name} (${x},${y}) even-odd mismatch`);
        assert.equal(nonZero, expected, `${icon.name} (${x},${y}) non-zero winding mismatch`);
      }
    }

    // Verify SVG path serialization & byte encoding
    const path = loopsToSvgPath(loops);
    assert.ok(path.startsWith('M') && path.endsWith('z'), `${icon.name}: malformed SVG path`);
    const bytes = encodeLoopsToBytes(loops);
    assert.equal(bytes[0], loops.length);
  }
});

test('all smooth icons compile into valid SVG paths and Int16 op streams within 14x14 safe area', () => {
  for (const icon of icons) {
    const sc = icon.smoothCompiled;
    assert.ok(sc.strokePath.length > 0 || sc.fillPath.length > 0, `${icon.name}: empty smooth paths`);
    assert.ok(sc.strokeOps.length > 0 || sc.fillOps.length > 0, `${icon.name}: empty smooth Swift ops`);
    assert.ok(sc.bounds.minX >= 1 - 1e-7 && sc.bounds.minY >= 1 - 1e-7, `${icon.name}: smooth min bounds out of safe area`);
    assert.ok(sc.bounds.maxX <= 15 + 1e-7 && sc.bounds.maxY <= 15 + 1e-7, `${icon.name}: smooth max bounds out of safe area`);
  }
});

test('Iconify package exports match both source variants and the source categories', () => {
  const pixel = require('@pixel-me/icon/iconify/pixel.json');
  const smooth = require('@pixel-me/icon/iconify/smooth.json');
  const names = icons.map(icon => icon.name).sort();

  assert.equal(pixel.prefix, 'pixel-me-icon');
  assert.equal(smooth.prefix, 'pixel-me-icon-smooth');
  for (const collection of [pixel, smooth]) {
    validateIconSet(structuredClone(collection));
    assert.equal(collection.info.palette, false);
    assert.equal(collection.info.total, icons.length);
    assert.equal(collection.width, 16);
    assert.equal(collection.height, 16);
    assert.deepEqual(Object.keys(collection.icons).sort(), names);
    assert.deepEqual(Object.values(collection.categories).flat().sort(), names);
    for (const { name, group } of icons) {
      assert.ok(collection.categories[group].includes(name), `${name}: incorrect Iconify category`);
    }
  }

  for (const { name, pixels, smoothCompiled } of icons) {
    const path = loopsToSvgPath(pixelsToLoops(pixels));
    assert.equal(pixel.icons[name].body,
      `<path fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges" d="${path}"/>`, name);
    const { strokePath, strokeWidth, fillPath } = smoothCompiled;
    const body = smooth.icons[name].body;
    assert.deepEqual([...body.matchAll(/ d="([^"]+)"/g)].map(m => m[1]), [strokePath, fillPath].filter(Boolean), name);
    if (strokePath) {
      assert.ok(body.includes(`stroke="currentColor" stroke-width="${strokeWidth}"`), name);
      assert.ok(body.includes('stroke-linecap="round" stroke-linejoin="round"'), name);
    }
    if (fillPath) assert.ok(body.includes('fill="currentColor"'), name);
  }
});

test('Android drawables preserve pixel contours, smooth strokes and filled accents', () => {
  const dir = 'dist/android/res/drawable';
  const files = readdirSync(dir);
  assert.equal(files.length, 2 * icons.length);
  for (const file of files) assert.match(file, /^pixel_me_icon_(smooth_)?[a-z0-9_]+\.xml$/);
  for (const icon of icons) {
    const id = icon.name.replaceAll('-', '_');
    const { strokePath, strokeWidth, fillPath } = icon.smoothCompiled;
    const pixelPath = loopsToSvgPath(pixelsToLoops(icon.pixels));
    for (const style of ['pixel', 'smooth']) {
      const prefix = style === 'pixel' ? 'pixel_me_icon' : 'pixel_me_icon_smooth';
      const xml = readFileSync(`${dir}/${prefix}_${id}.xml`, 'utf8');
      assert.match(xml, /<vector xmlns:android="http:\/\/schemas.android.com\/apk\/res\/android"/);
      assert.ok(xml.includes('android:width="16dp" android:height="16dp"'));
      assert.ok(xml.includes('android:viewportWidth="16" android:viewportHeight="16"'));
      const paths = [...xml.matchAll(/android:pathData="([^"]+)"/g)].map(m => m[1]);
      assert.deepEqual(paths, style === 'pixel' ? [pixelPath] : [strokePath, fillPath].filter(Boolean), id);
      if (style === 'pixel' || fillPath) assert.ok(xml.includes('android:fillColor="#FF000000"'), id);
      if (style === 'smooth' && strokePath) {
        assert.ok(xml.includes(`android:strokeColor="#FF000000" android:strokeWidth="${strokeWidth}"`), id);
        assert.ok(xml.includes('android:strokeLineCap="round" android:strokeLineJoin="round"'), id);
      }
    }
  }
});

test('standalone SVGs match each Iconify collection and its package metadata', () => {
  const pkg = require('../../package.json');
  for (const style of ['pixel', 'smooth']) {
    const set = require(`@pixel-me/icon/iconify/${style}.json`);
    assert.deepEqual(set.info.author, { name: pkg.author, url: pkg.homepage });
    assert.equal(set.info.version, pkg.version);
    assert.equal(set.info.license.spdx, 'MIT');
    assert.equal(set.info.license.url, 'https://github.com/pomelo-chuan/pixel-me-icon/blob/main/LICENSE');
    const dir = `dist/svg/${style}`;
    assert.deepEqual(readdirSync(dir).sort(), icons.map(({ name }) => name + '.svg').sort());
    for (const [name, { body }] of Object.entries(set.icons)) {
      const file = require.resolve(`@pixel-me/icon/svg/${style}/${name}.svg`);
      const svg = readFileSync(file, 'utf8');
      assert.equal(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">${body}</svg>\n`, file);
      validateIconSVG(svg);
    }
  }
});

test('Iconify SVG validation rejects invalid dimensions, paint, paths and elements', () => {
  const svg = readFileSync('dist/svg/pixel/home.svg', 'utf8');
  for (const invalid of [
    svg.replace('width="16"', 'width="20"'),
    svg.replace('0 0 16 16', '1 0 16 16'),
    svg.replace('currentColor', '#000'),
    svg.replace('currentColor', 'none'),
    svg.replace(/ d="[^"]+"/, ' d="M1 1L"'),
    svg.replace('<path', '<path onclick="alert(1)"'),
    svg.replace('<path', '<script/> <path'),
    svg.replace('<path', '<image href="external.svg"/><path'),
    svg.replace(/<path.*\/>/, ''),
  ]) assert.throws(() => validateIconSVG(invalid), invalid);
});

test('the Web package exposes collections, SVGs and the Tailwind plugin', () => {
  const pkg = require('../../package.json');
  assert.deepEqual(Object.keys(pkg.exports).sort(), [
    './iconify/pixel.json', './iconify/smooth.json', './svg/pixel/*.svg', './svg/smooth/*.svg', './tailwind',
  ]);
  assert.ok(require.resolve('@pixel-me/icon/tailwind').endsWith('tailwind.cjs'));
  assert.throws(() => require.resolve('@pixel-me/icon'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
  for (const path of ['dist/web', 'dist/svg-smooth', 'dist/sprite', 'preview/pixel-icon.min.js']) {
    assert.ok(!existsSync(path), `Obsolete output ${path}`);
  }
});

test('preview, design metadata and Swift glyphs match the catalog', () => {
  const meta = JSON.parse(readFileSync('dist/meta/icons.json', 'utf8'));
  const swift = readFileSync('src/swift/Generated/PixelMeIconGlyph.swift', 'utf8');
  const preview = readFileSync('preview/index.html', 'utf8');
  assert.equal(meta.version, require('../../package.json').version);
  assert.equal(meta.count, icons.length);
  assert.deepEqual(meta.variants, ['pixel', 'smooth']);
  assert.ok(preview.includes('<html lang="en">'));
  assert.doesNotMatch(preview, /<pixel-(?:me-)?icon|window\.Pixel(?:Me)?Icon|<script src=|\p{Script=Han}/u);
  for (const { name, camelName, pixels, smoothCompiled } of icons) {
    assert.equal(meta.icons[name].path, loopsToSvgPath(pixelsToLoops(pixels)));
    assert.equal(meta.icons[name].smooth.strokePath, smoothCompiled.strokePath);
    assert.ok(swift.includes(`case ${camelName} = "${name}"`), name);
    assert.ok(preview.includes(`"${name}":{"body":`), name);
  }
});

test('Iconify subsets retain dimensions, style and selected bodies only', () => {
  for (const style of ['pixel', 'smooth']) {
    const source = require(`@pixel-me/icon/iconify/${style}.json`);
    const result = subset(style, ['home', 'clock', 'home']);
    assert.deepEqual(Object.keys(result.icons), ['clock', 'home']);
    assert.equal(result.prefix, source.prefix);
    assert.equal(result.width, 16);
    assert.equal(result.height, 16);
    assert.deepEqual(result.icons.home, source.icons.home);
    assert.equal(result.categories, undefined);
  }
  assert.throws(() => subset('smooth', ['home', 'missing']), /missing/);
  assert.throws(() => subset('pixel', ['constructor']), /Unknown/);
  assert.throws(() => subset('pixel', []), /Usage/);
  assert.throws(() => subset('other', ['home']), /Usage/);
});

test('SVG normalization handles relative coordinates, implicit lines, shorthand curves and closure', () => {
  assert.deepEqual(parsePathToCommands('m2 2 2 2h2v2s2 2 4 0t1 2z'), [
    ['M', 2, 2], ['L', 4, 4], ['L', 6, 4], ['L', 6, 6],
    ['C', 6, 6, 8, 8, 10, 6], ['Q', 10, 6, 11, 8], ['Z'],
  ]);
  const shapes = ['M2 2L4 4', 'm8 8 2 2'].map(d => ({ type: 'path', d }));
  const compiled = compileSmoothIcon({ shapes });
  assert.deepEqual(parsePathToCommands(compiled.strokePath), [
    ['M', 2, 2], ['L', 4, 4], ['M', 8, 8], ['L', 10, 10],
  ]);
  const moon = icons.find(icon => icon.name === 'moon');
  assert.equal(moon.smoothCompiled.strokeOps.length, 46, 'preserve radius-corrected arc subdivision');
});

test('curve extents include extrema between sample points and full rounded stroke', () => {
  // Minimum at t = 2/7, between the old 1/16 samples.
  const shape = { type: 'path', d: 'M2 2Q4 0 6 5' };
  const filled = compileSmoothIcon({ shapes: [{ ...shape, fill: true }] });
  const stroked = compileSmoothIcon({ strokeWidth: 1.5, shapes: [shape] });
  assert.ok(Math.abs(filled.bounds.minY - 10 / 7) < 1e-9);
  assert.ok(Math.abs(stroked.bounds.minY - (10 / 7 - 0.75)) < 1e-9);
});

test('invalid source data fails before writing platform files', t => {
  const dir = mkdtempSync(join(tmpdir(), 'pixel-me-icon-validation-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const home = require('../../src/icons/home.json');
  const reject = (changes, message) => {
    writeFileSync(join(dir, 'home.json'), JSON.stringify({ ...home, ...changes }));
    assert.throws(() => loadAndValidateIcons(dir), message);
  };
  reject({ grid: [16, 16, 1] }, /grid/);
  reject({ safeArea: [0, 0, 16, 16] }, /safeArea/);
  reject({ label: '' }, /label/);
  reject({ pixels: ['#...............', ...home.pixels.slice(1)] }, /safe area/);
  reject({ smooth: { ...home.smooth, strokeWidth: 0 } }, /strokeWidth/);
  const shape = spec => ({ smooth: { shapes: [spec] } });
  reject(shape({ type: 'circle', cx: 8, cy: 8, r: -1 }), /\/r /);
  reject(shape({ type: 'path', d: 'M2 2L4 4', strokeWidth: 2 }), /additional properties/);
  reject(shape({ type: 'path', d: 'M3 2L3' }), /Unterminated/);
  reject(shape({ type: 'path', d: 'M2 2L3 4@' }), /Unexpected/);
  reject(shape({ type: 'path', d: 'M3 2' }), /no drawing/);
  reject(shape({ type: 'path', d: 'M3 2L1.73 4' }), /safe area/);
  reject(shape({ type: 'path', d: 'M3 2L400 4' }), /Int16/);
});

test('shared rings, monitor frames and rotated Pixel chevrons stay aligned', () => {
  const icon = name => icons.find(item => item.name === name);
  for (const [base, other] of [['clock', 'globe'], ['monitor', 'screensaver']]) {
    assert.deepEqual(icon(base).smooth.shapes[0], icon(other).smooth.shapes[0]);
    for (const [y, row] of icon(base).pixels.entries()) {
      const left = row.indexOf('#'), right = row.lastIndexOf('#');
      if (left < 0) continue;
      assert.equal(icon(other).pixels[y][left], '#', base);
      assert.equal(icon(other).pixels[y][right], '#', base);
    }
  }
  let pixels = icon('chevron-up').pixels;
  for (const direction of ['right', 'down', 'left', 'up']) {
    pixels = pixels.map((_, x) => pixels.map(row => row[x]).reverse().join(''));
    assert.deepEqual(pixels, icon('chevron-' + direction).pixels);
  }
});
