import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Builds the minimal icon preview site strictly from the compiled Web bundle
 * (`dist/web/index.mjs` + `dist/web/pixel-icon.min.js`).
 */
export async function generatePreviewSite(outputDir = 'preview') {
  const outDir = resolve(outputDir);
  mkdirSync(outDir, { recursive: true });

  // Read icon list directly from the built Web ESM bundle (cache-busted for repeat runs)
  const webEntryUrl = `${pathToFileURL(resolve('dist/web/index.mjs')).href}?t=${Date.now()}`;
  const { icons, iconNames } = await import(webEntryUrl);

  // Copy the built Web Component bundle alongside index.html so preview/ is self-contained
  copyFileSync(resolve('dist/web/pixel-icon.min.js'), resolve(outDir, 'pixel-icon.min.js'));

  const labels = Object.fromEntries(iconNames.map(name => [name, icons[name].label]));

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pixel Icon</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" rx="3" fill="#253c35"/><path fill="#fff1d3" fill-rule="evenodd" d="${(icons.settings || icons[iconNames[0]]).path}"/></svg>`)}">
  <style>
    :root {
      --bg: #f7f5ed;
      --card: #ffffff;
      --well: #f2f0e6;
      --ink: #243c34;
      --muted: #5b7064;
      --line: #dce0d5;
      --accent: #365e4a;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
    }
    [data-theme="dark"] {
      --bg: #16231e;
      --card: #1f312a;
      --well: #14201c;
      --ink: #f4f2dd;
      --muted: #8fb09f;
      --line: #2f453c;
      --accent: #a0d5b6;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--sans);
      background: var(--bg);
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
    }
    .wrap {
      max-width: 1160px;
      margin: 0 auto;
      padding: 28px 24px 56px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 24px;
    }
    .title {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    h1 {
      margin: 0;
      font-size: 20px;
      letter-spacing: -0.01em;
    }
    .count {
      font: 600 12px/1 var(--mono);
      color: var(--muted);
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    input[type="search"] {
      padding: 7px 10px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--card);
      color: var(--ink);
      font-size: 13px;
      width: 180px;
      outline: none;
    }
    input[type="search"]:focus { border-color: var(--accent); }
    .seg {
      display: inline-flex;
      padding: 2px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--card);
      gap: 2px;
    }
    .seg button {
      border: 0;
      background: transparent;
      color: var(--muted);
      padding: 5px 9px;
      border-radius: 6px;
      font: 500 12px/1 var(--mono);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .seg button.active {
      background: var(--ink);
      color: var(--bg);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
      gap: 12px;
    }
    .grid.compare {
      grid-template-columns: repeat(auto-fill, minmax(192px, 1fr));
    }
    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 16px 12px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      transition: border-color 0.12s, transform 0.12s;
    }
    .card:hover {
      border-color: var(--accent);
      transform: translateY(-1px);
    }
    .stage {
      width: 76px;
      height: 76px;
      border-radius: 9px;
      background: var(--well);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ink);
    }
    .pair {
      display: flex;
      gap: 8px;
    }
    .pair .stage {
      width: 74px;
      height: 74px;
    }
    .pair .stage.smooth {
      color: var(--accent);
    }
    pixel-icon {
      display: inline-flex;
      flex-shrink: 0;
    }
    .name {
      font: 600 12px/1.2 var(--mono);
      text-align: center;
    }
    .label {
      font-size: 11.5px;
      color: var(--muted);
      line-height: 1;
    }
    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%) translateY(10px);
      background: var(--ink);
      color: var(--bg);
      padding: 7px 14px;
      border-radius: 999px;
      font: 600 12px/1 var(--mono);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.15s, transform 0.15s;
    }
    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="title">
        <h1>Pixel Icon</h1>
        <span class="count" id="count"></span>
      </div>
      <div class="controls">
        <input id="search" type="search" placeholder="搜索图标..." autocomplete="off">
        <div class="seg" id="variants">
          <button type="button" data-variant="pixel">Pixel</button>
          <button type="button" data-variant="smooth">Smooth</button>
          <button type="button" data-variant="compare" class="active">对比</button>
        </div>
        <div class="seg" id="sizes">
          <button type="button" data-size="16">16</button>
          <button type="button" data-size="24">24</button>
          <button type="button" data-size="32" class="active">32</button>
          <button type="button" data-size="48">48</button>
        </div>
        <div class="seg" id="themes">
          <button type="button" data-theme="light" class="active" aria-label="浅色"><pixel-icon name="sun" size="14"></pixel-icon></button>
          <button type="button" data-theme="dark" aria-label="暗黑"><pixel-icon name="moon" size="14"></pixel-icon></button>
        </div>
      </div>
    </header>
    <main class="grid compare" id="grid"></main>
  </div>
  <div class="toast" id="toast"></div>

  <script src="./pixel-icon.min.js"></script>
  <script>
    const LABELS = ${JSON.stringify(labels)};
    const NAMES = (window.PixelIcon && window.PixelIcon.names) || Object.keys(LABELS);

    let size = 32;
    let variant = 'compare';
    let query = '';

    function render() {
      const q = query.trim().toLowerCase();
      const list = NAMES.filter(name => !q || name.includes(q) || (LABELS[name] || '').includes(q));
      const grid = document.getElementById('grid');
      grid.classList.toggle('compare', variant === 'compare');
      document.getElementById('count').textContent = list.length + ' / ' + NAMES.length;
      grid.innerHTML = list.map(name => {
        const visual = variant === 'compare'
          ? '<div class="pair">' +
              '<div class="stage" title="pixel"><pixel-icon name="' + name + '" variant="pixel" size="' + size + '"></pixel-icon></div>' +
              '<div class="stage smooth" title="smooth"><pixel-icon name="' + name + '" variant="smooth" size="' + size + '"></pixel-icon></div>' +
            '</div>'
          : '<div class="stage"><pixel-icon name="' + name + '" variant="' + variant + '" size="' + size + '"></pixel-icon></div>';
        return (
          '<div class="card" data-name="' + name + '" title="点击复制图标名">' +
            visual +
            '<div class="name">' + name + '</div>' +
            '<div class="label">' + (LABELS[name] || '') + '</div>' +
          '</div>'
        );
      }).join('');
    }

    function toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => el.classList.remove('show'), 1200);
    }

    document.getElementById('search').oninput = e => { query = e.target.value; render(); };

    document.getElementById('variants').onclick = e => {
      const btn = e.target.closest('[data-variant]');
      if (!btn) return;
      variant = btn.dataset.variant;
      document.querySelectorAll('#variants button').forEach(b => b.classList.toggle('active', b === btn));
      const themeVariant = variant === 'smooth' ? 'smooth' : 'pixel';
      document.querySelectorAll('#themes pixel-icon').forEach(el => el.setAttribute('variant', themeVariant));
      render();
    };

    document.getElementById('sizes').onclick = e => {
      const btn = e.target.closest('[data-size]');
      if (!btn) return;
      size = Number(btn.dataset.size);
      document.querySelectorAll('#sizes button').forEach(b => b.classList.toggle('active', b === btn));
      render();
    };

    document.getElementById('themes').onclick = e => {
      const btn = e.target.closest('[data-theme]');
      if (!btn) return;
      const t = btn.dataset.theme;
      document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : '');
      document.querySelectorAll('#themes button').forEach(b => b.classList.toggle('active', b === btn));
    };

    document.getElementById('grid').onclick = e => {
      const card = e.target.closest('.card');
      if (!card) return;
      navigator.clipboard?.writeText(card.dataset.name);
      toast('已复制: ' + card.dataset.name);
    };

    render();
  </script>
</body>
</html>
`;

  writeFileSync(resolve(outDir, 'index.html'), html);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await generatePreviewSite();
  console.log('✓ Built preview/ from dist/web/ bundle.');
}
