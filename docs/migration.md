# Migration guide

## From 1.3.5 to 1.3.6

Both styles gain 24 Christmas and winter holiday icons in the `holiday` group. Existing names and imports stay the same. Refresh custom Iconify subsets and copied Android resources to include the new icons. Handle the new cases in exhaustive Swift switches over `PixelMeIconGlyph`.

## From 1.3.4 to 1.3.5

Both styles gain 36 travel and transport icons in the `travel` group. Existing names and imports stay the same. Refresh custom Iconify subsets and copied Android resources to include the new icons. Handle the new cases in exhaustive Swift switches over `PixelMeIconGlyph`.

## From 1.3.3 to 1.3.4

Both styles gain 77 weather and lifestyle icons. Existing names and imports stay the same. Refresh custom Iconify subsets and copied Android resources to include the new icons. Handle the new cases in exhaustive Swift switches over `PixelMeIconGlyph`.

## From 1.3.2 to 1.3.3

Both styles gain 58 icons. Existing names and imports stay the same. Refresh custom Iconify subsets and copied Android resources to include the new icons. Handle the new cases in exhaustive Swift switches over `PixelMeIconGlyph`.

## From 1.3.1 to 1.3.2

Existing Iconify prefixes and imports stay the same. For individual files, use the new [standalone SVG paths](iconify.md#standalone-svg-files).

The 43 new AI brand icons are available in both styles. Refresh copied Android drawables and custom Iconify subsets to include them. Add the new cases to exhaustive Swift switches over `PixelMeIconGlyph`.

## From 1.3.0 to 1.3.1

Git checkouts no longer include `dist/` or `preview/`. Run `npm ci` and `npm run build` at the repository root before using local Android drawables, Iconify JSON or `dist/meta/icons.json`. Repeat the build after pulling icon changes. Published npm packages and GitHub release downloads still include their compiled assets.

All existing icons are unchanged. Upgrade to 1.3.1 to use the 35 new weather icons. Rebuild custom Iconify subsets and refresh copied Android resources to include the names you need. In Swift, handle the new cases in exhaustive switches over `PixelMeIconGlyph`.

## From 1.2 to 1.3

All existing names still work. Update `@pixel-me/icon` or the Swift package to 1.3.0. On Android, replace the AAR or refresh the XML files you use. Rebuild custom Iconify subsets to include new icons.

Review visual snapshots for `eye`, `eye-off`, `key`, `pin-off` and the Pixel version of `heart`. The closed eye now uses three lashes instead of a slash.

## Web distribution changes

Iconify is the single source of Web icons. Choose [runtime registration](iconify.md) for names selected at runtime or [Tailwind CSS](tailwind.md) for statically discoverable classes. Install the new assets and update templates together before removing an older deployed bundle.

| Previous integration | Replacement |
| --- | --- |
| `dist/web/pixel-icon.min.js` and `<pixel-icon name="home">` | Register `pixel.json` with Iconify and use `<iconify-icon icon="pixel-me-icon:home"></iconify-icon>`. Static sites can self-host Iconify and the JSON file. |
| `variant="smooth"` | Register `smooth.json` and use `pixel-me-icon-smooth:home`. |
| `size` and `label` attributes | Use `width` on the Iconify element and an accessible name on the parent control. |
| Root JavaScript imports, named glyphs, `registerPixelIcon`, `renderSvg` and bundled TypeScript declarations | Import the JSON subpaths listed in the [Iconify guide](iconify.md). Register collections with `addCollection` and use Iconify's own rendering API. Replace camel-case Web glyph names such as `chevronDown` with `chevron-down`. |
| Legacy SVG files in `dist/svg/` and `dist/svg-smooth/`, or `<use>` references to `dist/sprite/` | Use `dist/svg/pixel/` or `dist/svg/smooth/` in 1.3.2 and later. Replace sprite references with an Iconify element or a Tailwind icon class. |

The npm package exports `@pixel-me/icon/iconify/pixel.json`, `@pixel-me/icon/iconify/smooth.json` and `@pixel-me/icon/tailwind`. The Swift Package was renamed from `PixelIcon` (`PixelIcon`, `PixelIconGlyph`, `PixelIconShape`, `PixelIconStyle`) to `PixelMeIcon` (`PixelMeIcon`, `PixelMeIconGlyph`, `PixelMeIconShape`, `PixelMeIconStyle`). Android drawables use `pixel_me_icon_` and `pixel_me_icon_smooth_` under namespace `io.github.pomelochuan.pixelmeicon` (see the [Android guide](android.md)).

## Naming decisions

The 61 original icon identifiers and Swift cases are unchanged. Three proposed names were revised before the catalog expansion. Only the final names are available.

| Proposal | Final name | Reason |
| --- | --- | --- |
| `x-circle` | `close-circle` | Matches `close`. |
| `repeat` | `repeat-all` | Pairs with `repeat-one` and avoids a Swift keyword. |
| `radio` | `radio-checked` | Identifies the selected state of a radio control. |

## Metadata changes

If your app indexes localized labels or filters by category, rebuild those indexes from the current metadata. Use the stable `name` as the identifier. Choose accessible descriptions in your application's language and context.

### Updated labels

The expansion revised 50 Chinese `label` values to describe the drawing independently of the original app. Those values remain available in `dist/meta/icons.json` and Swift's `displayLabel`. The following icons are affected.

`app-grid`, `ellipsis`, `check`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `caret-up`, `caret-down`, `arrow-up-right`, `undo`, `layers`, `search`, `eye`, `refresh`, `swap`, `help`, `loading-ring`, `license`, `clock`, `calendar`, `play`, `pause`, `shuffle`, `music`, `volume`, `vibrate`, `settings`, `globe`, `monitor`, `screensaver`, `lightbulb`, `lock`, `scene`, `sun`, `moon`, `location`, `mountain`, `altitude`, `ruler`, `chart-line`, `trending-up`, `coins`, `percent`, `hash`, `heart`, `star`, `sparkle`, `paw`, `trophy`.

### Category changes

The following 54 icons changed groups. Update saved filters using this mapping.

| Previous group | Current group | Names |
| --- | --- | --- |
| `audio` | `media` | `music`, `vibrate`, `volume` |
| `finance` | `navigation` | `caret-down`, `caret-up` |
| `game` | `editing` | `layers` |
| `game` | `marks` | `star` |
| `game` | `media` | `pause`, `play`, `shuffle` |
| `general` | `communication` | `email` |
| `general` | `files` | `license` |
| `general` | `finance` | `hash` |
| `general` | `marks` | `heart`, `sparkle` |
| `general` | `navigation` | `app-grid` |
| `general` | `status` | `help` |
| `general` | `system` | `globe`, `lightbulb`, `lock` |
| `general` | `time` | `date-format` |
| `general` | `view` | `eye` |
| `navigation` | `editing` | `backspace`, `undo` |
| `navigation` | `status` | `loading-ring` |
| `navigation` | `view` | `refresh`, `search`, `swap` |
| `settings` | `appearance` | `scene` |
| `settings` | `data` | `chart-line`, `trending-up` |
| `settings` | `finance` | `coins`, `percent` |
| `settings` | `game` | `paw` |
| `settings` | `nature` | `altitude`, `barometer`, `location`, `mountain`, `ruler` |
| `settings` | `time` | `calendar`, `clock`, `hours-24` |
| `theme` | `appearance` | `moon`, `sun` |
| `theme` | `navigation` | `arrow-up-right` |
| `theme` | `system` | `monitor`, `screensaver`, `settings` |
| `utility` | `editing` | `eraser` |
| `utility` | `finance` | `divide`, `equals`, `minus`, `plus` |
| `utility` | `navigation` | `ellipsis` |
