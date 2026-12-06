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
  return { ...icon, loops, path, rects, bytes, smoothCompiled };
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
mkdirSync('dist/svg', { recursive: true });
mkdirSync('dist/svg-smooth', { recursive: true });
mkdirSync('dist/sprite', { recursive: true });
mkdirSync('dist/web', { recursive: true });
mkdirSync('dist/meta', { recursive: true });
mkdirSync('Sources/PixelIcon/Generated', { recursive: true });
mkdirSync('preview', { recursive: true });

// =========================================================================
// 1. Standalone SVG files (dist/svg/*.svg & dist/svg-smooth/*.svg)
// =========================================================================
for (const icon of compiled) {
  const pixelSvg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges">` +
    `<path fill-rule="evenodd" d="${icon.path}"/>` +
    `</svg>\n`;
  writeFileSync(join('dist/svg', `${icon.name}.svg`), pixelSvg);

  const smoothSvg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">` +
    buildSmoothInnerMarkup(icon.smoothCompiled) +
    `</svg>\n`;
  writeFileSync(join('dist/svg-smooth', `${icon.name}.svg`), smoothSvg);
}

// =========================================================================
// 2. SVG Symbol Sprites (pixel-icons.svg & smooth-icons.svg)
// =========================================================================
const pixelSpriteSymbols = compiled
  .map(
    icon =>
      `  <symbol id="${icon.name}" viewBox="0 0 16 16" shape-rendering="crispEdges">` +
      `<path fill="currentColor" fill-rule="evenodd" d="${icon.path}"/>` +
      `</symbol>`
  )
  .join('\n');
writeFileSync(
  'dist/sprite/pixel-icons.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${pixelSpriteSymbols}\n</svg>\n`
);

const smoothSpriteSymbols = compiled
  .map(
    icon =>
      `  <symbol id="${icon.name}" viewBox="0 0 16 16" fill="none">` +
      buildSmoothInnerMarkup(icon.smoothCompiled) +
      `</symbol>`
  )
  .join('\n');
writeFileSync(
  'dist/sprite/smooth-icons.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${smoothSpriteSymbols}\n</svg>\n`
);

// =========================================================================
// 3. Web Component (dist/web/pixel-icon.js & dist/web/pixel-icon.min.js)
// =========================================================================
const pathDictEntries = compiled.map(icon => `${JSON.stringify(icon.name)}:${JSON.stringify(icon.path)}`);
const smoothDictEntries = compiled.map(icon => {
  const sc = icon.smoothCompiled;
  const entry = [sc.strokePath];
  if (sc.fillPath || sc.strokeWidth !== 1.5) entry.push(sc.fillPath);
  if (sc.strokeWidth !== 1.5) entry.push(sc.strokeWidth);
  return `${JSON.stringify(icon.name)}:${JSON.stringify(entry)}`;
});

const webComponentSource = `/* pixel-icon — zero-dependency 16x16 pixel & smooth icon Web Component (generated) */
(function (global) {
  var PATHS = {\n    ${pathDictEntries.join(',\n    ')}\n  };
  var SMOOTH = {\n    ${smoothDictEntries.join(',\n    ')}\n  };

  function buildSvg(name, opts) {
    var variant = (opts && opts.variant) === 'smooth' ? 'smooth' : 'pixel';
    var size = opts && opts.size;
    var label = opts && opts.label;
    var sizeAttr = size
      ? ' width="' + (typeof size === 'number' ? size + 'px' : String(size)) + '" height="' + (typeof size === 'number' ? size + 'px' : String(size)) + '"'
      : ' width="100%" height="100%"';
    var a11yAttr = label
      ? ' role="img" aria-label="' + String(label).replace(/"/g, '&quot;') + '"'
      : ' aria-hidden="true"';

    if (variant === 'smooth') {
      var sm = SMOOTH[name];
      if (!sm) return '';
      var sp = sm[0] || '';
      var fp = sm[1] || '';
      var sw = sm[2] != null ? sm[2] : 1.5;
      var inner = '';
      if (sp) {
        inner += '<path fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" d="' + sp + '"/>';
      }
      if (fp) {
        inner += '<path fill="currentColor" stroke="none" d="' + fp + '"/>';
      }
      return '<svg viewBox="0 0 16 16" fill="none" focusable="false"' + sizeAttr + a11yAttr + '>' + inner + '</svg>';
    }

    var d = PATHS[name];
    if (!d) return '';
    return '<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" focusable="false"' + sizeAttr + a11yAttr + '><path fill-rule="evenodd" d="' + d + '"/></svg>';
  }

  if (typeof HTMLElement !== 'undefined' && typeof customElements !== 'undefined') {
    class PixelIconElement extends HTMLElement {
      static get observedAttributes() {
        return ['name', 'size', 'label', 'variant'];
      }
      connectedCallback() {
        this._render();
      }
      attributeChangedCallback() {
        if (this.isConnected) this._render();
      }
      _render() {
        var name = this.getAttribute('name') || '';
        var size = this.getAttribute('size');
        var label = this.getAttribute('label');
        var variant = this.getAttribute('variant') || 'pixel';
        if (size) {
          var cssSize = /^\\d+(\\.\\d+)?$/.test(size) ? size + 'px' : size;
          this.style.width = cssSize;
          this.style.height = cssSize;
        }
        if (!this.style.display) {
          this.style.display = 'inline-flex';
        }
        this.innerHTML = buildSvg(name, { label: label, variant: variant });
      }
    }

    if (!customElements.get('pixel-icon')) {
      customElements.define('pixel-icon', PixelIconElement);
    }
  }

  global.PixelIcon = {
    paths: PATHS,
    smooth: SMOOTH,
    names: Object.keys(PATHS),
    variants: ['pixel', 'smooth'],
    renderSvg: buildSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;

writeFileSync('dist/web/pixel-icon.js', webComponentSource);

// Lightweight deterministic minifier
const webComponentMin =
  `(function(g){var P={${pathDictEntries.join(',')}},M={${smoothDictEntries.join(',')}};` +
  `function S(n,o){var v=o&&o.variant==="smooth"?"smooth":"pixel",z=o&&o.size,l=o&&o.label,` +
  `sz=z?' width="'+(typeof z==="number"?z+"px":z)+'" height="'+(typeof z==="number"?z+"px":z)+'"':' width="100%" height="100%"',` +
  `ay=l?' role="img" aria-label="'+String(l).replace(/"/g,"&quot;")+'"':' aria-hidden="true"';` +
  `if(v==="smooth"){var m=M[n];if(!m)return"";var i="";` +
  `if(m[0])i+='<path fill="none" stroke="currentColor" stroke-width="'+(m[2]!=null?m[2]:1.5)+'" stroke-linecap="round" stroke-linejoin="round" d="'+m[0]+'"/>';` +
  `if(m[1])i+='<path fill="currentColor" stroke="none" d="'+m[1]+'"/>';` +
  `return'<svg viewBox="0 0 16 16" fill="none" focusable="false"'+sz+ay+">"+i+"</svg>";}` +
  `var d=P[n];if(!d)return"";return'<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" focusable="false"'+sz+ay+'><path fill-rule="evenodd" d="'+d+'"/></svg>';}` +
  `if(typeof HTMLElement!=="undefined"&&typeof customElements!=="undefined"){` +
  `class E extends HTMLElement{static get observedAttributes(){return["name","size","label","variant"];}` +
  `connectedCallback(){this._r()}attributeChangedCallback(){if(this.isConnected)this._r()}` +
  `_r(){var n=this.getAttribute("name")||"",z=this.getAttribute("size"),l=this.getAttribute("label"),v=this.getAttribute("variant")||"pixel";` +
  `if(z){var s=/^\\d+(\\.\\d+)?$/.test(z)?z+"px":z;this.style.width=s;this.style.height=s}` +
  `if(!this.style.display)this.style.display="inline-flex";this.innerHTML=S(n,{label:l,variant:v})}}` +
  `if(!customElements.get("pixel-icon"))customElements.define("pixel-icon",E);}` +
  `g.PixelIcon={paths:P,smooth:M,names:Object.keys(P),variants:["pixel","smooth"],renderSvg:S};` +
  `})(typeof window!=="undefined"?window:globalThis);\n`;

writeFileSync('dist/web/pixel-icon.min.js', webComponentMin);

// =========================================================================
// 4. Modern ESM + TypeScript definitions (dist/web/index.mjs & index.d.ts)
// =========================================================================
const esmIconExports = compiled
  .map(icon => {
    const sc = icon.smoothCompiled;
    const smoothObj = `Object.freeze({ strokeWidth: ${sc.strokeWidth}, strokePath: ${JSON.stringify(sc.strokePath)}, fillPath: ${JSON.stringify(sc.fillPath)} })`;
    return `export const ${icon.camelName} = Object.freeze({ name: ${JSON.stringify(icon.name)}, label: ${JSON.stringify(icon.label)}, group: ${JSON.stringify(icon.group)}, width: 16, height: 16, path: ${JSON.stringify(icon.path)}, smooth: ${smoothObj} });`;
  })
  .join('\n');

const esmMapEntries = compiled.map(icon => `  ${JSON.stringify(icon.name)}: ${icon.camelName}`).join(',\n');

const esmSource = `// Auto-generated by scripts/build.mjs — DO NOT EDIT.
${esmIconExports}

export const icons = Object.freeze({
${esmMapEntries}
});

export const iconNames = Object.freeze(Object.keys(icons));
export const iconVariants = Object.freeze(['pixel', 'smooth']);

export function renderSvg(nameOrIcon, options = {}) {
  const icon = typeof nameOrIcon === 'string' ? icons[nameOrIcon] : nameOrIcon;
  if (!icon) {
    throw new Error(\`Unknown pixel icon: "\${String(nameOrIcon)}"\`);
  }
  const { size = 16, className = '', label = '', variant = 'pixel' } = options;
  const s = typeof size === 'number' ? String(size) : size;
  const cls = className ? \` class="\${className.replace(/"/g, '&quot;')}"\` : '';
  const a11y = label
    ? \` role="img" aria-label="\${label.replace(/"/g, '&quot;')}"\`
    : ' aria-hidden="true"';

  if (variant === 'smooth') {
    const sm = icon.smooth;
    let inner = '';
    if (sm && sm.strokePath) {
      inner += \`<path fill="none" stroke="currentColor" stroke-width="\${sm.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" d="\${sm.strokePath}"/>\`;
    }
    if (sm && sm.fillPath) {
      inner += \`<path fill="currentColor" stroke="none" d="\${sm.fillPath}"/>\`;
    }
    return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 16 16" fill="none" focusable="false"\${cls}\${a11y}>\${inner}</svg>\`;
  }

  return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" focusable="false"\${cls}\${a11y}><path fill-rule="evenodd" d="\${icon.path}"/></svg>\`;
}

export function registerPixelIcon(subset = icons, tagName = 'pixel-icon') {
  if (typeof HTMLElement === 'undefined' || typeof customElements === 'undefined') return;
  if (customElements.get(tagName)) return;

  const lookup = Object.create(null);
  for (const value of Object.values(subset)) {
    if (value && typeof value.name === 'string' && typeof value.path === 'string') {
      lookup[value.name] = value;
    }
  }

  class PixelIconElement extends HTMLElement {
    static get observedAttributes() {
      return ['name', 'size', 'label', 'variant'];
    }
    connectedCallback() {
      this._render();
    }
    attributeChangedCallback() {
      if (this.isConnected) this._render();
    }
    _render() {
      const name = this.getAttribute('name') || '';
      const icon = lookup[name];
      const size = this.getAttribute('size');
      const label = this.getAttribute('label') || '';
      const variant = this.getAttribute('variant') === 'smooth' ? 'smooth' : 'pixel';
      if (size) {
        const cssSize = /^\\d+(\\.\\d+)?$/.test(size) ? \`\${size}px\` : size;
        this.style.width = cssSize;
        this.style.height = cssSize;
      }
      if (!this.style.display) this.style.display = 'inline-flex';
      this.innerHTML = icon
        ? renderSvg(icon, { size: '100%', label, variant })
        : '';
    }
  }

  customElements.define(tagName, PixelIconElement);
}
`;
writeFileSync('dist/web/index.mjs', esmSource);

const dtsIconNames = compiled.map(icon => `  | ${JSON.stringify(icon.name)}`).join('\n');
const dtsConstDecls = compiled.map(icon => `export declare const ${icon.camelName}: PixelIconDefinition;`).join('\n');

const dtsSource = `// Auto-generated by scripts/build.mjs — DO NOT EDIT.
export type PixelIconVariant = 'pixel' | 'smooth';

export type PixelIconName =
${dtsIconNames};

export interface SmoothIconData {
  readonly strokeWidth: number;
  readonly strokePath: string;
  readonly fillPath: string;
}

export interface PixelIconDefinition {
  readonly name: PixelIconName;
  readonly label: string;
  readonly group: string;
  readonly width: 16;
  readonly height: 16;
  readonly path: string;
  readonly smooth: SmoothIconData;
}

export interface RenderSvgOptions {
  size?: number | string;
  className?: string;
  label?: string;
  variant?: PixelIconVariant;
}

${dtsConstDecls}

export declare const icons: Readonly<Record<PixelIconName, PixelIconDefinition>>;
export declare const iconNames: readonly PixelIconName[];
export declare const iconVariants: readonly PixelIconVariant[];
export declare function renderSvg(nameOrIcon: PixelIconName | PixelIconDefinition, options?: RenderSvgOptions): string;
export declare function registerPixelIcon(subset?: Record<string, PixelIconDefinition>, tagName?: string): void;
`;
writeFileSync('dist/web/index.d.ts', dtsSource);

// =========================================================================
// 5. Metadata JSON for Design Scripts & Tooling (dist/meta/icons.json)
// =========================================================================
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
// 6. Swift Generated Glyph Data (Sources/PixelIcon/Generated/PixelIconGlyph.swift)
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

// =========================================================================
// 7. Minimal Preview Site (built directly from dist/web/ bundle)
// =========================================================================
await generatePreviewSite('preview');

const minBytes = Buffer.byteLength(webComponentMin, 'utf8');
const swiftPixelBytes = compiled.reduce((sum, i) => sum + i.bytes.length, 0);
const swiftSmoothBytes = compiled.reduce(
  (sum, i) => sum + (i.smoothCompiled.strokeOps.length + i.smoothCompiled.fillOps.length) * 2,
  0
);
console.log(`✓ Built ${compiled.length} icons (pixel + smooth):`);
console.log(`  - dist/svg/*.svg (${compiled.length} pixel files)`);
console.log(`  - dist/svg-smooth/*.svg (${compiled.length} smooth files)`);
console.log(`  - dist/sprite/pixel-icons.svg + smooth-icons.svg`);
console.log(`  - dist/web/pixel-icon.min.js (${minBytes} bytes raw)`);
console.log(`  - dist/web/index.mjs + index.d.ts`);
console.log(`  - dist/meta/icons.json`);
console.log(`  - Sources/PixelIcon/Generated/PixelIconGlyph.swift (${swiftPixelBytes}B pixel + ${swiftSmoothBytes}B smooth)`);
console.log(`  - preview/index.html + preview/pixel-icon.min.js (built from dist/web/)`);
