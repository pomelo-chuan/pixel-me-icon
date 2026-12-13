import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadAndValidateIcons } from './validate.mjs';
import { encodeLoopsToBytes, loopsToSvgPath, mergeRects, pixelsToLoops } from './contour.mjs';
import { compileSmoothIcon } from './smooth.mjs';
import { generatePreviewSite } from './gen-preview.mjs';

const icons = loadAndValidateIcons();

// Compile pixel contour loops + smooth vector paths and Swift byte/op encodings for every icon
const compiled = icons.map(icon => {
  const loops = pixelsToLoops(icon.pixels);
  const path = loopsToSvgPath(loops);
  const rects = mergeRects(icon.pixels);
  const bytes = encodeLoopsToBytes(loops);
  const smoothCompiled = compileSmoothIcon(icon.smooth);
  return { ...icon, path, rects, bytes, smoothCompiled };
});

function buildSmoothInnerMarkup(sc) {
  let inner = '';
  if (sc.strokePath) {
    inner += `<path fill="none" stroke="currentColor" stroke-width="${sc.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" d="${sc.strokePath}"/>`;
  }
  if (sc.fillPath) {
    inner += `<path fill="currentColor" stroke="none" d="${sc.fillPath}"/>`;
  }
  return inner;
}

// Clean & create output directories
rmSync('dist', { recursive: true, force: true });
const drawableDir = 'dist/android/res/drawable';
for (const dir of ['dist/iconify', 'dist/meta', drawableDir, 'Sources/PixelIcon/Generated']) {
  mkdirSync(dir, { recursive: true });
}

// Iconify supplies the outer SVG, so every body carries its own paint attributes.
const categories = Object.create(null);
for (const { group, name } of compiled) {
  (categories[group] ??= []).push(name);
}

function writeIconifyCollection(variant, prefix, renderBody) {
  const collection = {
    prefix,
    info: {
      name: variant === 'pixel' ? 'Pixel Icon' : 'Pixel Icon Smooth',
      author: { name: 'Pixel Icon contributors' },
      license: { title: 'MIT', spdx: 'MIT' },
      total: compiled.length,
      height: 16,
      palette: false,
    },
    width: 16,
    height: 16,
    icons: Object.fromEntries(compiled.map(icon => [icon.name, { body: renderBody(icon) }])),
    categories,
  };
  writeFileSync(`dist/iconify/${variant}.json`, JSON.stringify(collection, null, 2) + '\n');
}

writeIconifyCollection('pixel', 'pixel-icon', icon =>
  `<path fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges" d="${icon.path}"/>`
);
writeIconifyCollection('smooth', 'pixel-icon-smooth', icon => buildSmoothInnerMarkup(icon.smoothCompiled));

// Both Android Views and Compose read these same native VectorDrawables.
function writeDrawable(name, paths) {
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="16dp" android:height="16dp"
    android:viewportWidth="16" android:viewportHeight="16">
${paths.join('\n')}
</vector>
`;
  writeFileSync(join(drawableDir, `${name}.xml`), xml);
}

function filledPath(path) {
  return `    <path android:fillColor="#FF000000" android:pathData="${path}" />`;
}

for (const { name, path, smoothCompiled } of compiled) {
  const id = name.replaceAll('-', '_');
  // The contour winding preserves holes with Android's default non-zero fill on API 21+.
  writeDrawable(`pi_pixel_${id}`, [filledPath(path)]);
  const { strokePath, strokeWidth, fillPath } = smoothCompiled;
  const paths = [];
  if (strokePath) {
    paths.push(`    <path android:strokeColor="#FF000000" android:strokeWidth="${strokeWidth}"
        android:strokeLineCap="round" android:strokeLineJoin="round"
        android:pathData="${strokePath}" />`);
  }
  if (fillPath) paths.push(filledPath(fillPath));
  writeDrawable(`pi_smooth_${id}`, paths);
}

// Design metadata for downstream tooling.
const metaPayload = {
  version: '1.1.0',
  grid: [16, 16],
  safeArea: [1, 1, 14, 14],
  mode: 'mono',
  variants: ['pixel', 'smooth'],
  count: compiled.length,
  icons: Object.fromEntries(
    compiled.map(icon => [
      icon.name,
      {
        name: icon.name,
        camelName: icon.camelName,
        label: icon.label,
        group: icon.group,
        source: icon.source,
        grid: icon.grid,
        path: icon.path,
        rects: icon.rects,
        pixels: icon.pixels,
        smooth: {
          strokeWidth: icon.smoothCompiled.strokeWidth,
          strokePath: icon.smoothCompiled.strokePath,
          fillPath: icon.smoothCompiled.fillPath,
          shapes: icon.smooth.shapes,
        },
      },
    ])
  ),
};
writeFileSync('dist/meta/icons.json', JSON.stringify(metaPayload, null, 2) + '\n');

// =========================================================================
// Swift Generated Glyph Data (Sources/PixelIcon/Generated/PixelIconGlyph.swift)
// =========================================================================
const swiftCases = compiled
  .map(icon => `    case ${icon.camelName} = ${JSON.stringify(icon.name)}`)
  .join('\n');

const swiftDataCases = compiled
  .map(icon => `        case .${icon.camelName}: [${icon.bytes.join(', ')}]`)
  .join('\n');

const swiftLabelCases = compiled
  .map(icon => `        case .${icon.camelName}: ${JSON.stringify(icon.label)}`)
  .join('\n');

const swiftSmoothStrokeCases = compiled
  .map(icon => `        case .${icon.camelName}: [${icon.smoothCompiled.strokeOps.join(', ')}]`)
  .join('\n');

const swiftSmoothFillCases = compiled
  .map(icon => `        case .${icon.camelName}: [${icon.smoothCompiled.fillOps.join(', ')}]`)
  .join('\n');

const nonDefaultStrokeWidths = compiled.filter(icon => icon.smoothCompiled.strokeWidth !== 1.5);
const swiftStrokeWidthBody = nonDefaultStrokeWidths.length
  ? `        switch self {\n${nonDefaultStrokeWidths.map(icon => `        case .${icon.camelName}: ${icon.smoothCompiled.strokeWidth}`).join('\n')}\n        default: 1.5\n        }`
  : `        1.5`;

const swiftSource = `// Auto-generated by scripts/build.mjs — DO NOT EDIT.
// Source of truth: icons/*.json (${compiled.length} unified 16x16 monochrome icons — pixel & smooth)

import CoreGraphics
import Foundation

/// All available 16×16 monochrome icons (each glyph ships with both \`.pixel\` and \`.smooth\` styles).
public enum PixelIconGlyph: String, CaseIterable, Hashable, Sendable, Identifiable {
${swiftCases}

    public var id: String { rawValue }

    /// Logical grid size (16×16).
    public static let gridSize: Int = 16

    /// Human-readable Chinese label for catalog / debugging use.
    public var displayLabel: String {
        switch self {
${swiftLabelCases}
        }
    }

    /// Compact orthogonal contour encoding for \`.pixel\` style:
    /// \`[loopCount, vertexCount0, x0, y0, x1, y1, ..., vertexCount1, ...]\`
    /// where coordinates are integers in \`0...16\`, outer loops clockwise and holes counter-clockwise.
    @usableFromInline
    internal var encodedContours: [UInt8] {
        switch self {
${swiftDataCases}
        }
    }

    /// Logical stroke width (in 16×16 coordinate units) for \`.smooth\` style.
    @usableFromInline
    internal var smoothStrokeWidth: CGFloat {
${swiftStrokeWidthBody}
    }

    /// Compact fixed-point (1/100 unit) vector command stream for \`.smooth\` stroked paths:
    /// \`0 = move(x,y), 1 = line(x,y), 2 = quad(qx,qy,x,y), 3 = cubic(x1,y1,x2,y2,x,y), 4 = close()\`.
    @usableFromInline
    internal var encodedSmoothStrokeOps: [Int16] {
        switch self {
${swiftSmoothStrokeCases}
        }
    }

    /// Compact fixed-point (1/100 unit) vector command stream for \`.smooth\` filled accents.
    @usableFromInline
    internal var encodedSmoothFillOps: [Int16] {
        switch self {
${swiftSmoothFillCases}
        }
    }
}
`;
writeFileSync('Sources/PixelIcon/Generated/PixelIconGlyph.swift', swiftSource);

generatePreviewSite();
console.log(`✓ Built ${compiled.length} icons in both Pixel and Smooth styles:
  - dist/iconify/{pixel,smooth}.json
  - ${drawableDir}/ (${compiled.length * 2} VectorDrawables)
  - dist/meta/icons.json
  - Sources/PixelIcon/Generated/PixelIconGlyph.swift
  - preview/index.html`);
