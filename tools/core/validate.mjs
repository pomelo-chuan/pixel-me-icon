import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSource } from './schema.mjs';
import { compileSmoothIcon } from './smooth.mjs';

export function toCamelCase(kebab) {
  return kebab.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
}

function loadIcon(dir, file) {
  const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  validateSource(data);
  if (data.name !== file.slice(0, -5)) throw new Error('Name does not match filename');

  let inkCount = 0;
  for (const [y, row] of data.pixels.entries()) {
    for (const [x, cell] of [...row].entries()) {
      if (cell === '.') continue;
      if (x === 0 || x === 15 || y === 0 || y === 15) {
        throw new Error(`Pixel (${x}, ${y}) violates 14x14 safe area`);
      }
      inkCount++;
    }
  }
  if (!inkCount) throw new Error('Icon has no ink pixels');

  const smoothCompiled = compileSmoothIcon(data.smooth);
  const { minX, minY, maxX, maxY } = smoothCompiled.bounds;
  // Only tolerate floating-point noise in the native SVG geometry.
  const epsilon = 1e-7;
  if (![minX, minY, maxX, maxY].every(Number.isFinite) ||
      Math.min(minX, minY) < 1 - epsilon || Math.max(maxX, maxY) > 15 + epsilon) {
    throw new Error(`Smooth bounds [${minX}, ${minY}, ${maxX}, ${maxY}] violate 14x14 safe area`);
  }
  return { ...data, camelName: toCamelCase(data.name), inkCount, smoothCompiled };
}

export function loadAndValidateIcons(iconsDir = resolve('src/icons')) {
  const files = readdirSync(iconsDir).filter(f => f.endsWith('.json')).sort();
  if (!files.length) throw new Error(`No icon JSON files found in ${iconsDir}`);
  const seen = new Set();
  return files.map(file => {
    try {
      const icon = loadIcon(iconsDir, file);
      if (seen.has(icon.camelName)) throw new Error(`camelCase collision "${icon.camelName}"`);
      seen.add(icon.camelName);
      return icon;
    } catch (cause) {
      throw new Error(`${file}: ${cause.message}`, { cause });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const icons = loadAndValidateIcons();
  console.log(`✓ Validated ${icons.length} monochrome 16×16 icons (pixel + smooth, all within 14×14 safe area).`);
}
