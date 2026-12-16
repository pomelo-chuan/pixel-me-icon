# Contributing to Pixel Me Icon

Use the [issue tracker](https://github.com/pomelo-chuan/pixel-me-icon/issues) to report a bug or request an icon. Include a concrete use case and the closest existing icon. For a rendering issue, include the style, size, platform and a screenshot.

## Design review

1. Add or edit `src/icons/<kebab-case-name>.json`. Match the filename, use an existing group where possible and include both Pixel and Smooth drawings. Submit work you can distribute under the MIT license.
2. Keep the 16×16 canvas monochrome with a one-unit margin. Pixel uses `#` and `.` with single-pixel outlines. Allow for the full width of Smooth strokes. See [AGENTS.md](AGENTS.md) for shared geometry and naming rules.
3. Update `orderedNames` in `tools/design/generate.mjs` for catalog changes. Install `fc-match` and `hb-subset`, run `npm run design:setup` once and run `npm run design`. Keep a single master and preview in `Design/`.
4. Open `Design/Pixel-Me-Icons.png` after each export. Check margins, legibility at multiple sizes and text clipping. Share the preview in a draft pull request and wait for explicit design approval before building or testing icon changes. Repeat review after any visual revision.
5. After approval, update counts, translations and migration notes as needed. Regenerate and commit `dist/`, `preview/` and `src/swift/Generated/` alongside the sources.

## Build from source

Use Node.js 20 or later. Run `npm ci` once to install the locked build tools. They are development dependencies only. Swift tests require an Apple development environment with Swift 5.9 or later.

```sh
npm ci                 # Install locked build tools
npm run validate       # Check names, source data and both styles
npm run build          # Generate collections, drawables, Swift data, metadata and preview
npm run build:preview  # Rebuild the preview from existing Iconify collections
npm test               # Test generated outputs and pixel coverage
swift test             # Run Swift Package tests
npm run verify         # Validate, build and run both test suites
npm run test:web       # Install the packed library in a temporary consumer and compile Tailwind 3 and 4
npm run test:ios       # Compile the iOS Simulator target with Xcode
npm run test:android   # Compile and link resources with Android SDK 35
npm pack               # Create a local Web package from the current build
```

The build derives `dist/svg/{pixel,smooth}/<name>.svg` from the corresponding Iconify body. It uses `@iconify/tools` to check structure and colors alongside the 16×16 grid and path checks. CI runs `npm run test:web` to verify that the packed SVGs resolve through package exports and match both collections.

The build validates the catalog before writing files. Ajv checks source records, `svg-pathdata` normalizes paths and computes curve extrema, and Iconify Utils checks both collections. The compiler retains the integer Pixel contour tracer and the existing Swift arc subdivision. The platform generators in `tools/generators/` share one compilation per icon. Unchanged drawables and Swift data keep their timestamps.

For website or guide changes, run `npm --prefix website ci` and `npm --prefix website run build`. Keep the four guide translations aligned. For Swift changes, also run `npm run test:ios`. See [website/README.md](website/README.md) for local previews.

## Pull requests

Describe the user-visible change and list the checks you ran. Include migration steps for renamed or removed APIs. Maintainers follow the [release guide](.github/RELEASING.md).
