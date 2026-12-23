# Changelog

All notable changes to Pixel Me Icon are documented here.

This log follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). For release assets, see [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases).

## [Unreleased]

## [1.3.6] - 2026-12-23

### Added

- Added 24 Christmas and winter holiday icons in the `holiday` group, bringing the catalog to 643 names in both Pixel and Smooth.

| Use case | New icons |
| --- | --- |
| Classic symbols and characters | `christmas-tree`, `santa-hat`, `santa-claus`, `snowman`, `reindeer`, `gingerbread` |
| Decorations and ornaments | `wreath`, `ornament`, `stocking`, `jingle-bells`, `holly`, `candy-cane` |
| Holiday warmth and scenes | `candle`, `fireplace`, `sleigh`, `snow-globe`, `ribbon-bow`, `christmas-lights` |
| Winter wear and classics | `mittens`, `scarf`, `beanie`, `ice-skate`, `gift-sack`, `angel` |

### Upgrading from 1.3.5

Refresh custom Iconify subsets and copied Android resources to include the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases.

## [1.3.5] - 2026-12-19

### Added

- Added 36 icons in the `travel` group, bringing the catalog to 619 names in both Pixel and Smooth.
- Added the interactive Icon String demo to the documentation.

| Use case | New icons |
| --- | --- |
| Road transport | `car`, `taxi`, `bus`, `truck`, `van`, `motorcycle` |
| Personal mobility | `bicycle`, `scooter`, `walking`, `wheelchair` |
| Public transit | `train`, `subway`, `tram`, `cable-car` |
| Water and air travel | `ship`, `sailboat`, `helicopter`, `airplane-takeoff`, `airplane-landing` |
| Road infrastructure | `traffic-light`, `traffic-cone`, `parking`, `fuel`, `charging-station`, `road` |
| Navigation | `map-pin`, `map-pin-off`, `navigation`, `signpost`, `milestone` |
| Travel | `luggage`, `backpack`, `passport`, `ticket`, `hotel`, `beach` |

### Upgrading from 1.3.4

Refresh custom Iconify subsets and copied Android resources to include the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases.

## [1.3.4] - 2026-12-18

### Added

- Added 77 weather and lifestyle icons in both Pixel and Smooth, bringing the catalog to 583 names.

| Use case | New icons |
| --- | --- |
| Day and night forecasts | `cloud-moon-drizzle`, `cloud-moon-fog`, `cloud-moon-light`, `cloud-moon-lightning`, `cloud-moon-rain-heavy`, `cloud-moon-sleet`, `cloud-sun-drizzle`, `cloud-sun-fog`, `cloud-sun-light`, `cloud-sun-lightning`, `cloud-sun-rain-heavy`, `cloud-sun-sleet` |
| Moon phases and daylight | `daylight`, `moon-first-quarter`, `moon-full`, `moon-last-quarter`, `moon-new`, `moon-waning-crescent`, `moon-waning-gibbous`, `moon-waxing-crescent`, `moon-waxing-gibbous`, `moonrise`, `moonset` |
| Maps and radar | `isobars`, `locate`, `map`, `radar`, `route`, `satellite-dish`, `satellite`, `wind-flow` |
| Temperature and moisture | `celsius`, `dew-point`, `fahrenheit`, `feels-like`, `frost`, `humidity`, `snow-depth`, `snowfall` |
| Water and tides | `tide`, `water-temperature`, `waves` |
| Severe weather and hazards | `cloud-alert`, `cold-wave`, `drought`, `flood`, `heatwave`, `landslide`, `lightning-alert`, `road-ice`, `strong-wind`, `tsunami`, `wildfire` |
| Forecast conditions | `cloud-cover`, `cloud-height`, `cloud-lightning-heavy`, `cloud-rain-extreme`, `cloud-rain-storm`, `fog-dense`, `haze-heavy`, `solar-radiation`, `visibility`, `wind-direction`, `windsock` |
| Daily activities and health | `car-wash`, `fishing`, `laundry`, `mask`, `medicine`, `mosquito`, `pollen`, `running`, `shirt`, `sunglasses`, `sunscreen`, `umbrella`, `window-open` |

### Upgrading from 1.3.3

Refresh custom Iconify subsets and copied Android resources to include the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases.

## [1.3.3] - 2026-12-16

### Added

- Added 58 icons in both Pixel and Smooth, bringing the catalog to 506 names.
- Added a quick start to each localized `llms.txt` and the Tailwind guide. It covers installation, plugin registration for Tailwind CSS 3.4 and 4, HTML and React/Next.js JSX examples, and a React favorite button that switches between two complete class names Tailwind can detect.

| Use case | New icons |
| --- | --- |
| Interface | `language`, `qr-code`, `scan-line`, `share-2`, `grip-horizontal`, `expand`, `collapse`, `chevrons-up`, `chevrons-right`, `chevrons-down`, `chevrons-left`, `panel-left`, `panel-right`, `panel-top`, `layout-grid`, `layout-list` |
| System and appearance | `sun-dim`, `sun-bright`, `sun-moon`, `lightbulb-off`, `monitor-off`, `screen-rotation`, `battery-empty`, `battery-medium`, `signal`, `signal-off`, `shield-check`, `shield-alert` |
| Expressions | `smile`, `frown`, `meh`, `laugh`, `angry`, `surprised` |
| Pets | `rabbit`, `duck`, `fox`, `panda`, `penguin`, `hamster` |
| Food | `cherry`, `strawberry`, `watermelon`, `bread`, `burger`, `ice-cream` |
| Games | `sword`, `shield-game`, `heart-half`, `coin`, `castle`, `crystal` |
| Scenes | `tent`, `campfire`, `island`, `cabin`, `rainbow`, `planet` |

### Upgrading from 1.3.2

Existing names, drawings and import paths are unchanged. Refresh custom Iconify subsets and copied Android drawables to use the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` for the new cases.

## [1.3.2] - 2026-12-16

### Added

- Added 43 AI brand icons in both styles, bringing the catalog to 448 names. The AI category now includes Codex, Skydive, Gemini, Grok, Claude and Qwen. Existing names and drawings remain unchanged.
- Added standalone Pixel and Smooth SVGs to the npm package.
- Added the changelog to the documentation under Reference, along with links to open a page in ChatGPT, Gemini or Claude and a button to copy the prompt.

### Changed

- Both Iconify collections now include author, homepage and license details. Their prefixes are unchanged.
- The build now validates every SVG with `@iconify/tools` before packaging.

### Upgrading from 1.3.1

Refresh custom Iconify subsets and copied Android drawables to use the new icons. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases.

## [1.3.1] - 2026-12-16

### Added

- Added 35 weather icons in Pixel and Smooth styles, bringing the catalog to 405 names. The Nature category now includes day and night showers, rain and snow intensity, storms, atmospheric conditions and weather measurements.

### Changed

- Git checkouts now generate `dist/` and `preview/` locally. Swift Package Manager continues to use the checked-in glyph source.

### Upgrading from 1.3.0

Run `npm ci` followed by `npm run build` before using these files from a checkout.

All 1.3.0 names and drawings remain available. Update exhaustive Swift switches over `PixelMeIconGlyph` to handle the new cases and refresh custom subsets or copied resources as needed.

## [1.3.0] - 2026-12-15

### Added

- The new Lifestyle category includes `coffee`, `bed` and `pizza`.
- Added editor icons for heading levels, paragraphs, text color, unordered lists, indentation, horizontal rules, keyboard dismissal and sticky note actions. Existing `list`, `indent` and `outdent` names remain available.
- Added paired controls such as `toggle-left` and `toggle-right`, battery indicators, file actions, social brand marks (`x`, `twitter`), and filled variants of `heart`, `star` and `bookmark`.

### Changed

- Redrew `eye` and `eye-off` with three lashes each. The closed eye replaces the diagonal slash.
- Refined the teeth of `key` and aligned `pin-off` with `pin` in both styles. Matched the Pixel outline of `heart` to `heart-filled`.

### Upgrading from 1.2.0

All existing icon names remain available. If your Swift code uses a `switch` over `PixelMeIconGlyph` without a `default` branch, handle the new cases to keep the switch exhaustive.

Refresh any copied Android drawables or custom Iconify subsets and review snapshots of the five updated icons.

## [1.2.0] - 2026-12-14

### Added

- Added `cloud-check`, `cloud-off` and `sticky-note-plus` in both styles, bringing the catalog to 238 names.

### Changed

- Updated the OpenPencil design master, Iconify collections, SwiftUI/UIKit glyph table, and Android VectorDrawables.

## [1.1.1] - 2026-12-14

### Changed

- Updated the [npm README](https://www.npmjs.com/package/@pixel-me/icon/v/1.1.1) with matching Pixel and Smooth examples for Iconify and Tailwind CSS.
- Linked to Android downloads and clarified Swift Package Manager setup.

## [1.1.0] - 2026-12-14

### Added

- Included 235 icons in Pixel and Smooth styles across 18 categories.
- Published local Iconify collections and a Tailwind CSS 3.4 and 4 plugin as [`@pixel-me/icon`](https://www.npmjs.com/package/@pixel-me/icon/v/1.1.0). The collections use the `pixel-me-icon` and `pixel-me-icon-smooth` prefixes.
- Distributed SwiftUI and UIKit support through Swift Package Manager and Android resources as XML and an AAR.

### Migration

Users of the earlier Web bundle and sprites can follow the [migration guide](docs/migration.md).

[Unreleased]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.6...HEAD
[1.3.6]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.5...v1.3.6
[1.3.5]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.4...v1.3.5
[1.3.4]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.3...v1.3.4
[1.3.3]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/pomelo-chuan/pixel-me-icon/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.1.0
