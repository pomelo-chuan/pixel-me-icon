import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileSmoothIcon } from './smooth.mjs';

const KEBAB_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export function toCamelCase(kebab) {
  return kebab.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
}

export function loadAndValidateIcons(iconsDir = resolve('icons')) {
  const files = readdirSync(iconsDir)
    .filter(f => f.endsWith('.json'))
    .sort();

  if (files.length === 0) {
    throw new Error(`No icon JSON files found in ${iconsDir}`);
  }

  const seenNames = new Set();
  const seenCamel = new Set();
  const icons = [];

  for (const file of files) {
    const fullPath = join(iconsDir, file);
    const data = JSON.parse(readFileSync(fullPath, 'utf8'));
    const expectedName = file.slice(0, -'.json'.length);

    if (data.name !== expectedName) {
      throw new Error(`${file}: "name" (${data.name}) does not match filename (${expectedName})`);
    }
    if (!KEBAB_RE.test(data.name)) {
      throw new Error(`${file}: invalid kebab-case name "${data.name}"`);
    }
    if (seenNames.has(data.name)) {
      throw new Error(`${file}: duplicate icon name "${data.name}"`);
    }
    seenNames.add(data.name);

    const camelName = toCamelCase(data.name);
    if (seenCamel.has(camelName)) {
      throw new Error(`${file}: camelCase collision "${camelName}"`);
    }
    seenCamel.add(camelName);

    if (data.mode !== 'mono') {
      throw new Error(`${file}: expected mode "mono", got "${data.mode}"`);
    }
    if (!Array.isArray(data.grid) || data.grid[0] !== 16 || data.grid[1] !== 16) {
      throw new Error(`${file}: expected grid [16, 16]`);
    }
    if (!Array.isArray(data.pixels) || data.pixels.length !== 16) {
      throw new Error(`${file}: expected 16 pixel rows`);
    }

    let inkCount = 0;
    for (let r = 0; r < 16; r++) {
      const row = data.pixels[r];
      if (typeof row !== 'string' || row.length !== 16) {
        throw new Error(`${file}: row ${r} must be a 16-char string`);
      }
      for (let c = 0; c < 16; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        if (ch !== '#') {
          throw new Error(`${file}: invalid pixel char "${ch}" at (${c}, ${r})`);
        }
        if (r === 0 || r === 15 || c === 0 || c === 15) {
          throw new Error(`${file}: pixel (${c}, ${r}) violates 14x14 safe area`);
        }
        inkCount++;
      }
    }

    if (inkCount === 0) {
      throw new Error(`${file}: icon has zero ink pixels`);
    }

    // Validate smooth vector counterpart (1:1 required for every icon)
    if (!data.smooth || !Array.isArray(data.smooth.shapes) || data.smooth.shapes.length === 0) {
      throw new Error(`${file}: missing or empty "smooth.shapes" definition`);
    }
    const smoothCompiled = compileSmoothIcon(data.smooth);
    const { minX, minY, maxX, maxY } = smoothCompiled.bounds;
    const SAFE_MIN = 0.95; // 1.0px safe margin (0.05 tolerance for curve rounding)
    const SAFE_MAX = 15.05;
    if (
      !Number.isFinite(minX) ||
      minX < SAFE_MIN ||
      minY < SAFE_MIN ||
      maxX > SAFE_MAX ||
      maxY > SAFE_MAX
    ) {
      throw new Error(
        `${file}: smooth bounds [${minX.toFixed(2)}, ${minY.toFixed(2)}, ${maxX.toFixed(2)}, ${maxY.toFixed(2)}] violate 14x14 safe area [1, 15]`
      );
    }

    icons.push({
      ...data,
      camelName,
      inkCount,
    });
  }

  return icons;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const icons = loadAndValidateIcons();
  console.log(`✓ Validated ${icons.length} monochrome 16×16 icons (pixel + smooth, all within 14×14 safe area).`);
}
