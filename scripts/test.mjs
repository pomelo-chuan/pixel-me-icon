import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadAndValidateIcons } from './validate.mjs';
import { encodeLoopsToBytes, loopsToSvgPath, pixelsToLoops } from './contour.mjs';
import { compileSmoothIcon } from './smooth.mjs';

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

test('all icons validate (pixel + smooth) and respect 14x14 safe area', () => {
  const icons = loadAndValidateIcons();
  assert.equal(icons.length, 166);
});

test('orthogonal contour tracing matches original 16x16 pixels 100% under both even-odd and non-zero rules', () => {
  const icons = loadAndValidateIcons();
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
  const icons = loadAndValidateIcons();
  for (const icon of icons) {
    const sc = compileSmoothIcon(icon.smooth);
    assert.ok(sc.strokePath.length > 0 || sc.fillPath.length > 0, `${icon.name}: empty smooth paths`);
    assert.ok(sc.strokeOps.length > 0 || sc.fillOps.length > 0, `${icon.name}: empty smooth Swift ops`);
    assert.ok(sc.bounds.minX >= 0.95 && sc.bounds.minY >= 0.95, `${icon.name}: smooth min bounds out of safe area`);
    assert.ok(sc.bounds.maxX <= 15.05 && sc.bounds.maxY <= 15.05, `${icon.name}: smooth max bounds out of safe area`);
  }
});

test('Iconify package exports match both source variants and the source categories', () => {
  const require = createRequire(import.meta.url);
  const pixel = require('pixel-icon/iconify/pixel.json');
  const smooth = require('pixel-icon/iconify/smooth.json');
  const icons = loadAndValidateIcons();
  const names = icons.map(icon => icon.name).sort();

  assert.equal(pixel.prefix, 'pixel-icon');
  assert.equal(smooth.prefix, 'pixel-icon-smooth');
  for (const collection of [pixel, smooth]) {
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

  for (const { name, pixels, smooth: shapes } of icons) {
    const path = loopsToSvgPath(pixelsToLoops(pixels));
    assert.equal(pixel.icons[name].body,
      `<path fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges" d="${path}"/>`, name);
    const { strokePath, strokeWidth, fillPath } = compileSmoothIcon(shapes);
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
  const icons = loadAndValidateIcons();
  const dir = 'dist/android/res/drawable';
  const files = readdirSync(dir);
  assert.equal(files.length, 2 * icons.length);
  for (const file of files) assert.match(file, /^pi_(pixel|smooth)_[a-z0-9_]+\.xml$/);
  for (const icon of icons) {
    const id = icon.name.replaceAll('-', '_');
    const { strokePath, strokeWidth, fillPath } = compileSmoothIcon(icon.smooth);
    const pixelPath = loopsToSvgPath(pixelsToLoops(icon.pixels));
    for (const style of ['pixel', 'smooth']) {
      const xml = readFileSync(`${dir}/pi_${style}_${id}.xml`, 'utf8');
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

test('the Web package exposes only Iconify collections and their Tailwind plugin', () => {
  const require = createRequire(import.meta.url);
  const pkg = require('../package.json');
  assert.deepEqual(Object.keys(pkg.exports).sort(), ['./iconify/pixel.json', './iconify/smooth.json', './tailwind']);
  assert.ok(require.resolve('pixel-icon/tailwind').endsWith('tailwind.cjs'));
  assert.throws(() => require.resolve('pixel-icon'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
  for (const path of ['dist/web', 'dist/svg', 'dist/svg-smooth', 'dist/sprite', 'preview/pixel-icon.min.js']) {
    assert.ok(!existsSync(path), `Obsolete output ${path}`);
  }
});

test('preview, design metadata and Swift glyphs match the catalog', () => {
  const icons = loadAndValidateIcons();
  const meta = JSON.parse(readFileSync('dist/meta/icons.json', 'utf8'));
  const swift = readFileSync('Sources/PixelIcon/Generated/PixelIconGlyph.swift', 'utf8');
  const preview = readFileSync('preview/index.html', 'utf8');
  assert.equal(meta.count, icons.length);
  assert.deepEqual(meta.variants, ['pixel', 'smooth']);
  assert.ok(preview.includes('<html lang="en">'));
  assert.doesNotMatch(preview, /<pixel-icon|window\.PixelIcon|<script src=|\p{Script=Han}/u);
  for (const { name, camelName, pixels, smooth } of icons) {
    assert.equal(meta.icons[name].path, loopsToSvgPath(pixelsToLoops(pixels)));
    assert.equal(meta.icons[name].smooth.strokePath, compileSmoothIcon(smooth).strokePath);
    assert.ok(swift.includes(`case ${camelName} = "${name}"`), name);
    assert.ok(preview.includes(`"${name}":{"body":`), name);
  }
});
