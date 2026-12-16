# Changelog

## [1.3.3](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.3.3) — 2026-12-16

Add 58 icons in Pixel and Smooth, bringing the catalog to 506 names. Existing names, drawings and import paths stay the same.

Each localized `llms.txt` now includes the Tailwind CSS 3.4 and 4 setup, HTML and JSX examples, and a React favorite button that switches between two statically discoverable icon classes. The same examples appear in the Tailwind guide.

| Use case | New icons |
| --- | --- |
| Interface | `language`, `qr-code`, `scan-line`, `share-2`, `grip-horizontal`, `expand`, `collapse`, `chevrons-up`, `chevrons-right`, `chevrons-down`, `chevrons-left`, `panel-left`, `panel-right`, `panel-top`, `layout-grid`, `layout-list` |
| System and appearance | `sun-dim`, `sun-bright`, `sun-moon`, `lightbulb-off`, `monitor-off`, `screen-rotation`, `battery-empty`, `battery-medium`, `signal`, `signal-off`, `shield-check`, `shield-alert` |
| Expressions | `smile`, `frown`, `meh`, `laugh`, `angry`, `surprised` |
| Pets | `rabbit`, `duck`, `fox`, `panda`, `penguin`, `hamster` |
| Food | `cherry`, `strawberry`, `watermelon`, `bread`, `burger`, `ice-cream` |
| Games | `sword`, `shield-game`, `heart-half`, `coin`, `castle`, `crystal` |
| Scenes | `tent`, `campfire`, `island`, `cabin`, `rainbow`, `planet` |

Refresh custom Iconify subsets and copied Android drawables to use the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` for the new cases.

## [1.3.2](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.3.2) — 2026-12-16

Add 43 AI brand icons in both styles, bringing the catalog to 448 names. The AI category now includes Codex, Skydive, Gemini, Grok, Claude and Qwen. Existing names and drawings remain unchanged.

Include standalone Pixel and Smooth SVGs in the npm package. Both Iconify collections retain their prefixes and now include author, project homepage and license details. The build validates every SVG with `@iconify/tools` before packaging.

Add the project changelog under Reference. The documentation now offers links to open the current page in ChatGPT, Gemini or Claude and a button to copy the prompt.

Refresh custom Iconify subsets and copied Android drawables to use the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases.

## [1.3.1](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.3.1) — 2026-12-16

Git checkouts now generate `dist/` and `preview/` locally. Run `npm ci` followed by `npm run build` before using these files from a checkout. Swift Package Manager continues to use the checked-in glyph source.

Add 35 weather icons in Pixel and Smooth styles, bringing the catalog to 405 names. The Nature category now includes day and night showers, rain and snow intensity, storms, atmospheric conditions and weather measurements.

All 1.3.0 names and drawings remain available. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases and refresh custom subsets or copied resources as needed.

## [1.3.0](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.3.0) — 2026-12-15

### Added

- The new Lifestyle category includes `coffee`, `bed` and `pizza`.
- Add editor icons for heading levels, paragraphs, text color, unordered lists, indentation, horizontal rules, keyboard dismissal and sticky note actions. Existing `list`, `indent` and `outdent` names remain available.
- Add paired controls such as `toggle-left` and `toggle-right`, battery indicators, file actions, social brand marks (`x`, `twitter`), and filled variants of `heart`, `star` and `bookmark`.

### Changed

- Redraw `eye` and `eye-off` with three lashes each. The closed eye replaces the diagonal slash.
- Refine the teeth of `key` and align `pin-off` with `pin` in both styles. Match the Pixel outline of `heart` to `heart-filled`.

### Upgrading from 1.2.0

All existing icon names remain available. If your Swift code uses a `switch` over `PixelMeIconGlyph` without a `default` branch, handle the new cases to keep the switch exhaustive.

Refresh any copied Android drawables or custom Iconify subsets and review snapshots of the five updated icons.

## [1.2.0](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.2.0) — 2026-12-14

- Add 3 new monochrome 16×16 icons in both Pixel and Smooth styles: `cloud-check`, `cloud-off`, and `sticky-note-plus` (total 238 icons).
- Update OpenPencil design master, Iconify collections, SwiftUI/UIKit glyph table, and Android VectorDrawables.

## [1.1.1](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.1.1) — 2026-12-14

- Update the [npm README](https://www.npmjs.com/package/@pixel-me/icon/v/1.1.1) with matching Pixel and Smooth examples for Iconify and Tailwind CSS.
- Link to Android downloads and clarify Swift Package Manager setup.

## [1.1.0](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.1.0) — 2026-12-14

- Include 235 icons in Pixel and Smooth styles across 18 categories.
- Publish local Iconify collections and a Tailwind CSS 3.4 and 4 plugin as [`@pixel-me/icon`](https://www.npmjs.com/package/@pixel-me/icon/v/1.1.0). The collections use the `pixel-me-icon` and `pixel-me-icon-smooth` prefixes.
- Distribute SwiftUI and UIKit support through Swift Package Manager and Android resources as XML and an AAR.

Users of the earlier Web bundle and sprites can follow the [migration guide](docs/migration.md).
