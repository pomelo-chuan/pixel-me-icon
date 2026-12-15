# Pixel Me Icon Documentation Site

Static Astro documentation site, interactive icon explorer, and `llms.txt` endpoints for Pixel Me Icon.

This workspace is intentionally isolated from the root `package.json` so core package builds, tests, and `npm pack` stay minimal. It reads directly from the repository's single sources of truth:

- `../src/icons/*.json` (single source of icon names, labels, and `group` categories)
- `../dist/iconify/{pixel,smooth}.json` (compiled Pixel and Smooth SVG bodies)
- `../docs/*.md`, `../docs/zh-CN/*.md`, `../docs/zh-TW/*.md`, `../docs/ja/*.md` (auto-discovered multilingual guides in English, Simplified Chinese, Traditional Chinese, and Japanese)

## Local development

```sh
npm ci
npm --prefix website ci
npm --prefix website run dev
```

Visit `http://localhost:4321/`. Both `dev` and `build` run the root icon build first. Install both sets of dependencies before running either command.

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
- `/llms-full.txt` — Complete documentation and a cross-platform lookup table for all icons in one file
- `/iconify/pixel.json` & `/iconify/smooth.json` — Compiled Iconify collections

## Cloudflare Workers Static Assets

Production uses the `pixel-me-icon` Worker with `icon.pixel-me.cc` as its custom domain. In Workers Builds, use the repository root (`/`), production branch `main`, Node.js 24, an empty build command and `npx wrangler deploy` as the deploy command.

The root `wrangler.jsonc` installs the locked website dependencies, runs Astro and serves `website/dist` with the custom 404 page. The repository's `preview/` contains the standalone icon browser. Run `npx wrangler deploy --dry-run` from the root to check the production build locally.

## Alternative deployment on Cloudflare Pages

Connect the repository to Pages using the `main` production branch and the Astro preset.
Set the root directory to `website`, the build command to `npm --prefix .. ci && npm run build`, and the output directory to `dist` relative to that root. Use `NODE_VERSION=24`. Keep the full repository checkout available for the icon collections and guides.

Add `icon.pixel-me.cc` under **Custom domains** in the Pages dashboard. The production origin defaults to `https://icon.pixel-me.cc/`. Remove any previous `SITE_URL` override when switching to this domain.

The build generates `/sitemap.xml`, `/robots.txt`, `/share.png`, and `/404.html`. Pages reads `public/_headers` from the build output to cache fingerprinted assets and allow cross-origin requests to the Iconify collections.

To check routing and headers locally, run `npx wrangler pages dev website/dist` from the repository root after building.

## Deployment environment variables

- `SITE_URL`: Optional origin override for canonical URLs, language alternates, social previews, the sitemap, robots.txt and LLM links.
- `BASE_PATH`: Optional subpath prefix such as `/pixel-me-icon` when hosting on GitHub Pages (defaults to `/`).
