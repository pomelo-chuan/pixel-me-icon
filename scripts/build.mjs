import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadAndValidateIcons } from './validate.mjs';
import { encodeLoopsToBytes, loopsToSvgPath, mergeRects, pixelsToLoops } from './contour.mjs';
import { generatePreviewSite } from './gen-preview.mjs';

const icons = loadAndValidateIcons();

// Compile contour loops, SVG path, merged rects, and Swift byte encoding for every icon
const compiled = icons.map(icon => {
  const loops = pixelsToLoops(icon.pixels);
  const path = loopsToSvgPath(loops);
  const rects = mergeRects(icon.pixels);
  const bytes = encodeLoopsToBytes(loops);
  return { ...icon, loops, path, rects, bytes };
});

// Clean & create output directories
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/svg', { recursive: true });
mkdirSync('dist/sprite', { recursive: true });
mkdirSync('dist/web', { recursive: true });
mkdirSync('dist/meta', { recursive: true });
mkdirSync('Sources/PixelIcon/Generated', { recursive: true });
mkdirSync('preview', { recursive: true });

// =========================================================================
// 1. Standalone SVG files (dist/svg/*.svg)
// =========================================================================
for (const icon of compiled) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges">` +
    `<path fill-rule="evenodd" d="${icon.path}"/>` +
    `</svg>\n`;
  writeFileSync(join('dist/svg', `${icon.name}.svg`), svg);
}

// =========================================================================
// 2. SVG Symbol Sprite (dist/sprite/pixel-icons.svg)
// =========================================================================
const spriteSymbols = compiled
  .map(
    icon =>
      `  <symbol id="${icon.name}" viewBox="0 0 16 16" shape-rendering="crispEdges">` +
      `<path fill="currentColor" fill-rule="evenodd" d="${icon.path}"/>` +
      `</symbol>`
  )
  .join('\n');
writeFileSync(
  'dist/sprite/pixel-icons.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${spriteSymbols}\n</svg>\n`
);

// =========================================================================
// 3. Web Component (dist/web/pixel-icon.js & dist/web/pixel-icon.min.js)
// =========================================================================
const pathDictEntries = compiled.map(icon => `${JSON.stringify(icon.name)}:${JSON.stringify(icon.path)}`);

const webComponentSource = `/* pixel-icon — zero-dependency 16x16 pixel icon Web Component (generated) */
(function (global) {
  var PATHS = {\n    ${pathDictEntries.join(',\n    ')}\n  };

  function buildSvg(name, opts) {
    var d = PATHS[name];
    if (!d) return '';
    var size = opts && opts.size;
    var label = opts && opts.label;
    var attrs = 'viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" focusable="false"';
    if (size) {
      var s = typeof size === 'number' ? size + 'px' : String(size);
      attrs += ' width="' + s + '" height="' + s + '"';
    } else {
      attrs += ' width="100%" height="100%"';
    }
    if (label) {
      attrs += ' role="img" aria-label="' + String(label).replace(/"/g, '&quot;') + '"';
    } else {
      attrs += ' aria-hidden="true"';
    }
    return '<svg ' + attrs + '><path fill-rule="evenodd" d="' + d + '"/></svg>';
  }

  if (typeof HTMLElement !== 'undefined' && typeof customElements !== 'undefined') {
    class PixelIconElement extends HTMLElement {
      static get observedAttributes() {
        return ['name', 'size', 'label'];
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
        if (size) {
          var cssSize = /^\\d+(\\.\\d+)?$/.test(size) ? size + 'px' : size;
          this.style.width = cssSize;
          this.style.height = cssSize;
        }
        if (!this.style.display) {
          this.style.display = 'inline-flex';
        }
        this.innerHTML = buildSvg(name, { label: label });
      }
    }

    if (!customElements.get('pixel-icon')) {
      customElements.define('pixel-icon', PixelIconElement);
    }
  }

  global.PixelIcon = {
    paths: PATHS,
    names: Object.keys(PATHS),
    renderSvg: buildSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;

writeFileSync('dist/web/pixel-icon.js', webComponentSource);

// Lightweight deterministic minifier (safe for our known generated template)
const webComponentMin =
  `(function(g){var P={${pathDictEntries.join(',')}};` +
  `function S(n,o){var d=P[n];if(!d)return"";var z=o&&o.size,l=o&&o.label,` +
  `a='viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" focusable="false"';` +
  `a+=z?' width="'+(typeof z==="number"?z+"px":z)+'" height="'+(typeof z==="number"?z+"px":z)+'"':' width="100%" height="100%"';` +
  `a+=l?' role="img" aria-label="'+String(l).replace(/"/g,"&quot;")+'"':' aria-hidden="true"';` +
  `return"<svg "+a+'><path fill-rule="evenodd" d="'+d+'"/></svg>';}` +
  `if(typeof HTMLElement!=="undefined"&&typeof customElements!=="undefined"){` +
  `class E extends HTMLElement{static get observedAttributes(){return["name","size","label"];}` +
  `connectedCallback(){this._r()}attributeChangedCallback(){if(this.isConnected)this._r()}` +
  `_r(){var n=this.getAttribute("name")||"",z=this.getAttribute("size"),l=this.getAttribute("label");` +
  `if(z){var s=/^\\d+(\\.\\d+)?$/.test(z)?z+"px":z;this.style.width=s;this.style.height=s}` +
  `if(!this.style.display)this.style.display="inline-flex";this.innerHTML=S(n,{label:l})}}` +
  `if(!customElements.get("pixel-icon"))customElements.define("pixel-icon",E);}` +
  `g.PixelIcon={paths:P,names:Object.keys(P),renderSvg:S};` +
  `})(typeof window!=="undefined"?window:globalThis);\n`;

writeFileSync('dist/web/pixel-icon.min.js', webComponentMin);

// =========================================================================
// 4. Modern ESM + TypeScript definitions (dist/web/index.mjs & index.d.ts)
// =========================================================================
const esmIconExports = compiled
  .map(
    icon =>
      `export const ${icon.camelName} = Object.freeze({ name: ${JSON.stringify(icon.name)}, label: ${JSON.stringify(icon.label)}, group: ${JSON.stringify(icon.group)}, width: 16, height: 16, path: ${JSON.stringify(icon.path)} });`
  )
  .join('\n');

const esmMapEntries = compiled.map(icon => `  ${JSON.stringify(icon.name)}: ${icon.camelName}`).join(',\n');

const esmSource = `// Auto-generated by scripts/build.mjs — DO NOT EDIT.
${esmIconExports}

export const icons = Object.freeze({
${esmMapEntries}
});

export const iconNames = Object.freeze(Object.keys(icons));

export function renderSvg(nameOrIcon, options = {}) {
  const icon = typeof nameOrIcon === 'string' ? icons[nameOrIcon] : nameOrIcon;
  if (!icon) {
    throw new Error(\`Unknown pixel icon: "\${String(nameOrIcon)}"\`);
  }
  const { size = 16, className = '', label = '' } = options;
  const s = typeof size === 'number' ? String(size) : size;
  const cls = className ? \` class="\${className.replace(/"/g, '&quot;')}"\` : '';
  const a11y = label
    ? \` role="img" aria-label="\${label.replace(/"/g, '&quot;')}"\`
    : ' aria-hidden="true"';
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
      return ['name', 'size', 'label'];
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
      if (size) {
        const cssSize = /^\\d+(\\.\\d+)?$/.test(size) ? \`\${size}px\` : size;
        this.style.width = cssSize;
        this.style.height = cssSize;
      }
      if (!this.style.display) this.style.display = 'inline-flex';
      this.innerHTML = icon
        ? renderSvg(icon, { size: '100%', label })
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
export type PixelIconName =
${dtsIconNames};

export interface PixelIconDefinition {
  readonly name: PixelIconName;
  readonly label: string;
  readonly group: string;
  readonly width: 16;
  readonly height: 16;
  readonly path: string;
}

export interface RenderSvgOptions {
  size?: number | string;
  className?: string;
  label?: string;
}

${dtsConstDecls}

export declare const icons: Readonly<Record<PixelIconName, PixelIconDefinition>>;
export declare const iconNames: readonly PixelIconName[];
export declare function renderSvg(nameOrIcon: PixelIconName | PixelIconDefinition, options?: RenderSvgOptions): string;
export declare function registerPixelIcon(subset?: Record<string, PixelIconDefinition>, tagName?: string): void;
`;
writeFileSync('dist/web/index.d.ts', dtsSource);

// =========================================================================
// 5. Metadata JSON for Design Scripts & Tooling (dist/meta/icons.json)
// =========================================================================
const metaPayload = {
  version: '1.0.0',
  grid: [16, 16],
  safeArea: [1, 1, 14, 14],
  mode: 'mono',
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

const swiftSource = `// Auto-generated by scripts/build.mjs — DO NOT EDIT.
// Source of truth: icons/*.json (24 unified 16x16 monochrome pixel icons)

import Foundation

/// All available 16×16 monochrome pixel icons.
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

    /// Compact orthogonal contour encoding:
    /// \`[loopCount, vertexCount0, x0, y0, x1, y1, ..., vertexCount1, ...]\`
    /// where coordinates are integers in \`0...16\`, outer loops clockwise and holes counter-clockwise.
    @usableFromInline
    internal var encodedContours: [UInt8] {
        switch self {
${swiftDataCases}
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
const swiftTotalBytes = compiled.reduce((sum, i) => sum + i.bytes.length, 0);
console.log(`✓ Built ${compiled.length} icons:`);
console.log(`  - dist/svg/*.svg (${compiled.length} files)`);
console.log(`  - dist/sprite/pixel-icons.svg`);
console.log(`  - dist/web/pixel-icon.min.js (${minBytes} bytes raw)`);
console.log(`  - dist/web/index.mjs + index.d.ts`);
console.log(`  - dist/meta/icons.json`);
console.log(`  - Sources/PixelIcon/Generated/PixelIconGlyph.swift (${swiftTotalBytes} bytes contour data)`);
console.log(`  - preview/index.html + preview/pixel-icon.min.js (built from dist/web/)`);
