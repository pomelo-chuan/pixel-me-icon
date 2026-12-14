# Pixel Me Icon Documentation Site

Static Astro documentation site, interactive icon explorer, and `llms.txt` endpoints for Pixel Me Icon.

This workspace is intentionally isolated from the root `package.json` so core package builds, tests, and `npm pack` stay minimal. It reads directly from the repository's single sources of truth:

- `../src/icons/*.json` (single source of icon names, labels, and `group` categories)
- `../dist/iconify/{pixel,smooth}.json` (compiled Pixel and Smooth SVG bodies)
- `../docs/*.md`, `../docs/zh-CN/*.md`, `../docs/zh-TW/*.md`, `../docs/ja/*.md` (auto-discovered multilingual guides in English, Simplified Chinese, Traditional Chinese, and Japanese)

## Local development

```sh
npm --prefix website install
npm --prefix website run dev
```

Visit `http://localhost:4321/`.

## Static build

```sh
npm --prefix website run build
npm --prefix website run preview
```

Output is written to `website/dist/` and includes:

- `/` — Landing page with interactive Pixel vs Smooth comparison and platform quick starts
- `/icons` — Interactive explorer for all icons with inspector drawer and multi-platform copy snippets
- `/docs` & `/docs/<slug>` — Rendered guides from `../docs/*.md`
- `/docs/<slug>.md` — Raw Markdown mirrors of every guide
- `/llms.txt` — Concise llmstxt.org index
- `/llms-full.txt` — Complete single-file documentation and 235-icon cross-platform lookup table
- `/iconify/pixel.json` & `/iconify/smooth.json` — Compiled Iconify collections

## Deployment environment variables

- `SITE_URL`: Canonical origin used in `llms.txt` and `llms-full.txt` links (defaults to `https://pixel-me-icon.pages.dev`).
- `BASE_PATH`: Optional subpath prefix such as `/pixel-me-icon` when hosting on GitHub Pages (defaults to `/`).
