/* pixel-icon — zero-dependency 16x16 pixel icon Web Component (generated) */
(function (global) {
  var PATHS = {
    "altitude":"M7 1h2v1h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-2h1v-1h1v-1h1v-1h1zM7 6h2v5h-2zM1 12h2v1h-2zM4 12h2v1h-2zM7 12h2v1h-2zM10 12h2v1h-2zM13 12h2v1h-2zM1 14h14v1h-14z",
    "app-grid":"M3 2h3v1h1v3h-1v1h-3v-1h-1v-3h1zM10 2h3v1h1v3h-1v1h-3v-1h-1v-3h1zM3 9h3v1h1v3h-1v1h-3v-1h-1v-3h1zM10 9h3v1h1v3h-1v1h-3v-1h-1v-3h1z",
    "arrow-up-right":"M5 3h8v8h-2v-4h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h-5z",
    "barometer":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM7 3h1v1h-1zM13 3h1v2h-1zM1 5h1v6h-1zM4 5h1v1h-1zM10 5h1v1h-1zM14 5h1v6h-1zM9 6h1v1h-1zM3 7h1v1h-1zM8 7h1v3h-2v-2h1zM12 7h1v1h-1zM2 11h1v2h-1zM5 11h1v1h-1zM10 11h1v1h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z",
    "calendar":"M4 1h2v1h4v-1h2v1h2v12h-12v-12h2zM3 6v7h10v-7zM4 7h2v2h-2zM7 7h2v2h-2zM10 7h2v2h-2zM4 10h2v2h-2zM7 10h2v2h-2z",
    "chart-line":"M2 1h1v7h1v-1h1v-1h1v-1h2v1h1v1h1v1h-2v-1h-2v1h-1v1h-1v1h-1v2h11v2h-12zM12 2h3v3h-1v-1h-1v-1h-1zM11 4h2v1h-1v1h-1v1h-1v-2h1z",
    "check":"M12 4h2v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h2v1h1v1h2v-1h1v-1h1v-1h1v-1h1v-1h1z",
    "chevron-down":"M3 5h2v1h1v1h1v1h2v-1h1v-1h1v-1h2v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1z",
    "chevron-left":"M10 3h1v2h-1v1h-1v1h-1v2h1v1h1v1h1v2h-1v-1h-1v-1h-1v-1h-1v-1h-1v-2h1v-1h1v-1h1v-1h1z",
    "chevron-right":"M5 3h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-1v-2h1v-1h1v-1h1v-2h-1v-1h-1v-1h-1z",
    "chevron-up":"M7 6h2v1h1v1h1v1h1v1h1v1h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-1h1z",
    "clock":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM13 3h1v2h-1zM7 4h1v4h4v1h-5zM1 5h1v6h-1zM14 5h1v6h-1zM2 11h1v2h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z",
    "close":"M3 4h2v1h1v1h1v1h2v-1h1v-1h1v-1h2v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-2h-1v-1h-1v-1h-1z",
    "coins":"M4 1h6v1h-6zM2 2h2v1h-2zM10 2h2v1h-2zM1 3h1v2h-1zM4 3h6v1h-6zM12 3h1v2h-1zM2 5h10v2h-6v-1h-4zM1 6h1v2h-1zM14 6h1v1h-1zM4 7h2v1h-2zM12 7h2v1h-2zM2 8h2v1h-1v1h-1zM6 8h6v1h-6zM14 8h1v3h-1v2h-1v1h-8v-1h-1v-2h-1v-1h11zM5 11v1h8v-1z",
    "date-format":"M1 2h14v11h-14zM2 3v9h12v-9zM3 4h2v1h-2zM6 4h7v1h-7zM3 6h4v1h-4zM8 6h5v1h-5zM3 8h3v1h-3zM7 8h6v1h-6zM3 10h2v1h-2zM6 10h2v1h-2zM9 10h4v1h-4z",
    "email":"M6 1h4v1h3v4h1v1h-1v1h-1v-5h-8v5h-1v-1h-1v-1h1v-4h3zM5 4h3v1h-3zM10 4h1v1h-1zM5 6h6v1h-6zM1 7h1v7h1v-1h1v1h8v-1h1v1h1v-7h1v8h-14zM4 8h1v1h-1zM11 8h1v1h-1zM5 9h1v1h-1zM10 9h1v1h-1zM6 10h4v1h-4zM5 11h1v1h-1zM10 11h1v1h-1zM4 12h1v1h-1zM11 12h1v1h-1z",
    "globe":"M5 1h6v1h-2v1h-2v-1h-2zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h2v-1h1v1h4v-1h1v1h2v-2h1v2h1v6h-1v2h-1v-2h-2v1h-1v-1h-4v1h-1v-1h-2v2h-1v-2h-1v-6h1zM6 3h1v1h-1zM9 3h1v1h-1zM2 6v4h3v-4zM6 6v4h4v-4zM11 6v4h3v-4zM6 12h1v1h-1zM9 12h1v1h-1zM3 13h2v1h-2zM7 13h2v1h2v1h-6v-1h2zM11 13h2v1h-2z",
    "heart":"M3 3h4v1h2v-1h4v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-4h1z",
    "hours-24":"M2 4h4v1h1v2h-1v1h-1v1h-1v1h-1v1h4v1h-6v-2h1v-1h1v-1h1v-1h1v-2h-2v1h-2v-1h1zM9 4h2v3h2v-3h2v8h-2v-4h-4z",
    "license":"M2 1h9v1h1v1h-1v2h2v-1h1v10h-12zM3 2v11h10v-7h-3v-4zM12 3h1v1h-1zM5 7h6v1h-6zM5 9h6v1h-6zM5 11h4v1h-4z",
    "lightbulb":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v4h-1zM6 3h2v1h-2zM13 3h1v4h-1zM5 4h1v1h-1zM3 7h1v1h-1zM12 7h1v1h-1zM4 8h1v1h-1zM11 8h1v1h-1zM5 9h6v1h-6zM5 11h6v1h-6zM6 13h4v1h-4z",
    "location":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v6h-1zM13 3h1v6h-1zM7 4h2v1h1v2h-1v1h-2v-1h-1v-2h1zM3 9h1v1h-1zM12 9h1v1h-1zM4 10h1v1h-1zM11 10h1v1h-1zM5 11h1v1h-1zM10 11h1v1h-1zM6 12h1v1h-1zM9 12h1v1h-1zM7 13h2v1h-2z",
    "monitor":"M1 2h14v9h-6v2h3v1h-8v-1h3v-2h-6zM2 3v7h12v-7zM4 4h2v1h-1v1h-1z",
    "moon":"M5 1h4v1h-1v1h-2v1h-1v1h-1v5h1v1h1v1h2v1h2v-1h2v-1h2v1h-1v2h-2v1h-6v-1h-2v-1h-1v-2h-1v-6h1v-2h1v-1h2zM12 3h1v1h1v1h-1v1h-1v-1h-1v-1h1z",
    "mountain":"M9 2h1v1h1v1h1v1h1v1h1v2h1v5h-14v-4h1v-1h1v-1h1v-1h1v1h1v1h1v2h1v1h-2v-2h-1v-1h-1v1h-1v1h-1v2h12v-3h-1v-2h-1v-1h-1v-1h-1v-1h-1v1h-1v1h-1v1h-1v-2h1v-1h1v-1h1z",
    "paw":"M5 2h2v3h-2zM9 2h2v3h-2zM2 5h2v3h-2zM12 5h2v3h-2zM6 7h4v1h1v1h1v1h1v3h-1v1h-2v-1h-1v-1h-2v1h-1v1h-2v-1h-1v-3h1v-1h1v-1h1z",
    "percent":"M2 2h4v4h-4zM12 2h2v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1zM3 3v2h2v-2zM10 9h4v4h-4zM11 10v2h2v-2z",
    "refresh":"M4 2h7v1h1v1h2v-1h1v3h-4v-2h-1v-1h-5v1h-1v3h-2v-3h1v-1h1zM12 8h2v3h-1v1h-1v1h-7v-1h-1v-1h-2v1h-1v-3h4v2h1v1h5v-1h1z",
    "ruler":"M4 1h8v14h-8zM5 2v12h6v-2h-4v-1h4v-1h-2v-1h2v-1h-4v-1h4v-1h-2v-1h2v-1h-4v-1h4v-1z",
    "scene":"M1 2h14v12h-14zM2 3v10h1v-4h1v-1h1v-1h1v-1h1v1h1v1h1v2h-1v1h-1v1h-1v1h1v-1h1v-1h1v-1h1v-1h1v-1h1v1h1v4h1v-10zM11 4h2v2h-2z",
    "screensaver":"M1 2h14v9h-6v2h3v1h-8v-1h3v-2h-6zM2 3v7h12v-7zM7 4h1v1h1v1h1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h1v-1h1zM11 4h1v1h-1z",
    "search":"M4 2h5v1h1v1h1v4h-1v1h-1v1h-5v-1h-1v-1h-1v-4h1v-1h1zM5 3v1h-1v1h-1v2h1v1h1v1h3v-1h1v-1h1v-2h-1v-1h-1v-1zM10 9h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-1v-1h1z",
    "settings":"M6 1h4v2h1v-1h2v1h1v2h-1v1h2v4h-2v1h1v2h-1v1h-2v-1h-1v2h-4v-2h-1v1h-2v-1h-1v-2h1v-1h-2v-4h2v-1h-1v-2h1v-1h2v1h1zM6 5v1h-1v4h1v1h4v-1h1v-4h-1v-1z",
    "sun":"M7 1h2v2h-2zM2 2h1v1h-1zM13 2h1v1h-1zM3 3h1v1h-1zM12 3h1v1h-1zM6 4h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1zM1 7h2v2h-2zM13 7h2v2h-2zM3 12h1v1h-1zM12 12h1v1h-1zM2 13h1v1h-1zM7 13h2v2h-2zM13 13h1v1h-1z",
    "swap":"M9 2h2v1h1v1h1v1h1v1h-2v1h-1v1h-2v-1h1v-1h-8v-2h8v-1h-1zM5 8h2v1h-1v1h8v2h-8v1h1v1h-2v-1h-1v-1h-1v-1h-1v-1h2v-1h1z"
  };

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
          var cssSize = /^\d+(\.\d+)?$/.test(size) ? size + 'px' : size;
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
