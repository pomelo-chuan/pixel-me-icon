# Pixel Me Icon contributor guide

Communicate with contributors in Simplified Chinese. Write project documentation, preview text and design annotations in English. Keep existing localized metadata compatible with downstream consumers.

Pixel Me Icon provides monochrome 16×16 icons for Web through Iconify, iOS through SwiftUI and UIKit, and Android through VectorDrawable. Tailwind CSS uses the same Iconify collections. The catalog includes the interface icons from `pixel-timer` and `pixel-me-website`.

## Design rules

- Every icon has a Pixel and a Smooth drawing on a 16×16 canvas. Keep all ink in the 14×14 safe area. Leave rows and columns 0 and 15 empty in Pixel. Account for the full stroke width in Smooth.
- Keep icons monochrome. Use only `#` and `.` in pixel rows. Use `currentColor` on Web, `.foregroundStyle(...)` in SwiftUI and tint on Android.
- Use a single integer grid for Pixel. Keep closed outlines one pixel wide. Use clean two-pixel steps for `close`, `check`, `chevron-*` and `arrow-up-right`. Avoid fused three-pixel blocks. Smooth uses rounded strokes and filled details.
- Preserve shared geometry. `clock` and `globe` share the same 14×14 ring. `monitor` and `screensaver` share the monitor frame. The four chevrons are exact 90-degree rotations.
- Match each `name` to its filename in kebab-case. Iconify keeps the name, Swift uses lower camel case and Android uses snake case after `pixel_me_icon_` or `pixel_me_icon_smooth_`.

## Design approval comes first

Use OpenPencil for every icon addition, modification, removal or visual rule change, including size and stroke changes.

1. Update the relevant icon sources and `orderedNames` in `tools/design/generate.mjs`. Run `npm run design` to generate `Design/Pixel-Me-Icons.fig` and `Design/Pixel-Me-Icons.png`.
2. Open the exported PNG after every export. Check each drawing, safe margins, clarity at multiple sizes, and text for overlaps or clipping. Share the preview for review.
3. Wait for explicit approval before compiling icon changes, running automated tests or integrating them downstream. If a drawing needs another change, update the design and repeat the review.
4. Maintain one master file and one preview. Do not create per-icon or per-iteration copies. Run `npm run design:setup` to install the isolated design CLI, or set `OPENPENCIL_CLI`. The design generator uses `tools/design/local-fonts.mjs` for font subsets and requires Node.js 20+, OpenPencil CLI 0.16, `fc-match` and `hb-subset`.

## Sources and generated files

- `src/icons/*.json` is the single source of icon geometry and `group` categories. Each file defines `group`, `pixels` and `smooth`. For additions, removals or renames, update `orderedNames`, counts and migration notes as needed.
- `tools/core/validate.mjs` checks names, uniqueness, monochrome grids and safe areas. `tools/core/contour.mjs` traces orthogonal boundaries, cancels shared edges and encodes compact Swift contours. `tools/core/smooth.mjs` compiles rounded vector paths.
- `tools/build.mjs` rebuilds `dist/`, generates the Swift glyph enum and invokes the preview generator. Run `npm ci` before building or testing. The locked development tools are not runtime dependencies of consumers.
- `dist/iconify/{pixel,smooth}.json` are the only Web collections. The npm tarball includes both collections, the Tailwind plugin, package metadata, README and LICENSE. `tools/tailwind.cjs` registers both with `@iconify/tailwind`. Keep framework-specific adapters out of the public exports.
- `dist/android/res/drawable/` contains native Android resources. `dist/meta/icons.json` is for downstream design tools. Never edit any file under `dist/` manually.
- `src/swift/` contains the Swift Package. Never hand-edit `Generated/PixelMeIconGlyph.swift`. Swift tests live in `tools/tests/swift/`.
- `tools/preview/generate.mjs` builds `preview/index.html` exclusively from the two compiled Iconify collections. Keep the preview focused on browsing icons. Never hand-edit `preview/` or read raw icon sources from the preview generator.
- `tools/tests/icons.mjs` checks every pixel under even-odd and non-zero fill rules and verifies generated platform outputs.

## Verification

Run checks from the repository root after code or icon changes. Follow the design approval sequence above for icon changes.

- `npm run design` regenerates the OpenPencil master and preview. Inspect the exported PNG.
- `npm run verify` runs validation, the full build, Node tests and Swift tests. All stages must pass before delivery.
- For changes under `src/swift/`, especially UIKit, also run `xcodebuild -scheme PixelMeIcon -destination 'generic/platform=iOS Simulator' build` to verify compilation for the iOS 15+ simulator target.
- `npm run preview` runs `tools/preview/serve.mjs` at `http://127.0.0.1:4390/`. After changing preview scripts, check rendering and the browser console.

## Releases

Follow the [release guide](.github/RELEASING.md) when writing release notes, choosing a version, publishing a tag or verifying a release.

Use the [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) format for [CHANGELOG.md](CHANGELOG.md). For release assets, see [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases).

## Downstream projects

Do not modify downstream repositories without explicit confirmation.

- `../pixel-timer` is an iOS 15+ SwiftUI app and widget. Its XcodeGen `project.yml` references this package. Its `Tools/native-settings.mjs` and `Tools/design.mjs` consume `dist/meta/icons.json`.
- `../pixel-me-website` is a static site deployed on Cloudflare Pages. It previously copied `dist/web/pixel-icon.min.js` and used `<pixel-icon>`. Migrate it separately using `docs/iconify.md` before replacing that asset.
