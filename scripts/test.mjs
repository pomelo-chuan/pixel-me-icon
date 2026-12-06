import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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

test('all 48 icons validate (pixel + smooth) and respect 14x14 safe area', () => {
  const icons = loadAndValidateIcons();
  assert.equal(icons.length, 48);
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

test('all 35 smooth icons compile into valid SVG paths and Int16 op streams within 14x14 safe area', () => {
  const icons = loadAndValidateIcons();
  for (const icon of icons) {
    const sc = compileSmoothIcon(icon.smooth);
    assert.ok(sc.strokePath.length > 0 || sc.fillPath.length > 0, `${icon.name}: empty smooth paths`);
    assert.ok(sc.strokeOps.length > 0 || sc.fillOps.length > 0, `${icon.name}: empty smooth Swift ops`);
    assert.ok(sc.bounds.minX >= 0.95 && sc.bounds.minY >= 0.95, `${icon.name}: smooth min bounds out of safe area`);
    assert.ok(sc.bounds.maxX <= 15.05 && sc.bounds.maxY <= 15.05, `${icon.name}: smooth max bounds out of safe area`);
  }
});

test('built Web, SVG, Sprite, Meta and Swift artifacts exist and stay in sync for both pixel and smooth', async () => {
  const icons = loadAndValidateIcons();
  const webMod = await import('../dist/web/index.mjs');
  assert.equal(webMod.iconNames.length, icons.length);
  assert.deepEqual([...webMod.iconVariants], ['pixel', 'smooth']);

  const meta = JSON.parse(readFileSync('dist/meta/icons.json', 'utf8'));
  assert.equal(meta.count, icons.length);
  assert.deepEqual(meta.variants, ['pixel', 'smooth']);

  for (const icon of icons) {
    const svgPath = `dist/svg/${icon.name}.svg`;
    assert.ok(existsSync(svgPath), `Missing ${svgPath}`);
    const svg = readFileSync(svgPath, 'utf8');
    assert.ok(svg.includes('shape-rendering="crispEdges"'));
    assert.ok(svg.includes('fill="currentColor"'));

    const smoothSvgPath = `dist/svg-smooth/${icon.name}.svg`;
    assert.ok(existsSync(smoothSvgPath), `Missing ${smoothSvgPath}`);
    const smoothSvg = readFileSync(smoothSvgPath, 'utf8');
    assert.ok(smoothSvg.includes('viewBox="0 0 16 16"'));
    assert.ok(smoothSvg.includes('stroke-linecap="round"') || smoothSvg.includes('fill="currentColor"'));

    const renderedPixel = webMod.renderSvg(icon.name, { size: 32, label: icon.label });
    assert.ok(renderedPixel.includes('width="32"'));
    assert.ok(renderedPixel.includes('shape-rendering="crispEdges"'));
    assert.ok(renderedPixel.includes(`aria-label="${icon.label}"`));

    const renderedSmooth = webMod.renderSvg(icon.name, { size: 24, label: icon.label, variant: 'smooth' });
    assert.ok(renderedSmooth.includes('width="24"'));
    assert.ok(!renderedSmooth.includes('crispEdges'));
    assert.ok(renderedSmooth.includes(`aria-label="${icon.label}"`));
  }

  assert.ok(existsSync('dist/sprite/pixel-icons.svg'));
  assert.ok(existsSync('dist/sprite/smooth-icons.svg'));
  assert.ok(existsSync('dist/web/pixel-icon.min.js'));
  assert.ok(existsSync('dist/web/index.d.ts'));
  assert.ok(existsSync('Sources/PixelIcon/Generated/PixelIconGlyph.swift'));
  assert.ok(existsSync('preview/index.html'));
});
