# Pixel Me Icon

简体中文指南 · [Iconify](docs/zh-CN/iconify.md) · [Tailwind CSS](docs/zh-CN/tailwind.md) · [iOS](docs/zh-CN/ios.md) · [Android](docs/zh-CN/android.md) · [迁移指南](docs/zh-CN/migration.md)

**235 monochrome icons in 18 categories**, each available in Pixel and Smooth styles. Both styles use a 16×16 canvas with a one-unit margin. Pick an icon name from `src/icons/` (or browse `preview/index.html`) and use it across Web, iOS and Android.

| Platform | Integration guide | Pixel | Smooth |
| --- | --- | --- | --- |
| Web | [Iconify](docs/iconify.md) | `pixel-me-icon:home` | `pixel-me-icon-smooth:home` |
| Web | [Iconify + Tailwind CSS](docs/tailwind.md) | `icon-[pixel-me-icon--home]` | `icon-[pixel-me-icon-smooth--home]` |
| iOS | [Swift Package for SwiftUI and UIKit](docs/ios.md) | `PixelMeIcon(.home)` | `PixelMeIcon(.home, style: .smooth)` |
| Android | [VectorDrawable for Views and Compose](docs/android.md) | `R.drawable.pixel_me_icon_home` | `R.drawable.pixel_me_icon_smooth_home` |

**Upgrading an existing consumer?** The project was renamed to `pixel-me-icon` (`PixelMeIcon` on Swift, `pixel_me_icon_*` on Android), and the legacy `<pixel-icon>` element, root JavaScript and TypeScript exports, standalone SVG files and sprites have been removed. Follow the [migration guide](docs/migration.md) before updating a consumer. Original icon identifiers are unchanged.

## Browse the icons

In a checkout, open `preview/index.html` directly or run `npm run preview` and visit `http://127.0.0.1:4390/`. Search by name or category, compare styles on light and dark backgrounds, and click a tile to copy its name. The preview embeds both local Iconify collections.

- **Pixel** uses an integer grid. Sizes of 16, 32 or 48 pixels keep the steps even.
- **Smooth** uses rounded strokes and filled accents. It works well at intermediate sizes such as 20 or 24 pixels.

Both styles inherit color from the consuming UI. Each icon's `group` field in `src/icons/*.json` is the single source of truth for category membership. See [migration](docs/migration.md) for the naming history and metadata changes.

## Choose the right files

| Location in the repository | Contents |
| --- | --- |
| `src/icons/` | One JSON source per icon with both drawings |
| `tools/core/`, `tools/generators/` | Validation, geometry and platform generators |
| `tools/design/`, `tools/preview/` | OpenPencil and browser preview tooling |
| `tools/tests/` | Node, Swift, Web and Android tests |
| `tools/android/` | Gradle library and Maven configuration |
| `dist/iconify/` | `pixel.json` and `smooth.json`, each with 235 icons |
| `tools/tailwind.cjs` | Tailwind plugin that uses both local Iconify collections |
| `Package.swift`, `src/swift/` | Swift Package with both styles |
| `dist/android/res/drawable/` | 470 XML resources for Android |
| `dist/meta/icons.json` | Internal design metadata for downstream tools |
| `Design/Pixel-Me-Icons.fig`, `Design/Pixel-Me-Icons.png` | OpenPencil master and high-resolution overview |

The npm package contains the Web integrations and guides. Use a repository checkout for the Swift Package, Android resources, design files and preview.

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

The build validates the catalog before writing files. Ajv checks source records, `svg-pathdata` normalizes paths and computes curve extrema, and Iconify Utils checks both collections. The compiler retains the integer Pixel contour tracer and the existing Swift arc subdivision. The platform generators in `tools/generators/` share one compilation per icon. Unchanged drawables and Swift data keep their timestamps.

For a smaller Web bundle, [extract a subset](docs/iconify.md#extract-a-subset) at build time. For Android, [build an AAR or a local Maven repository](docs/android.md#build-an-android-library). The version in `package.json` also supplies the generated metadata and Maven version.

The [verification workflow](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/.github/workflows/verify.yml) checks generated files, packaged Web consumers, Apple builds, AAPT2 and the release AAR. Web integration tests download the consumer packages into a temporary folder. Normal builds and unit tests run offline after `npm ci`.

For icon changes, follow `AGENTS.md` in the checkout. Edit both styles in `src/icons/*.json`, update the design order and catalog, then run `npm run design`. Inspect the OpenPencil preview and obtain approval before compiling the change. Design generation requires `fc-match` and `hb-subset`. Run `npm run design:setup` once to install OpenPencil CLI 0.16 under `tools/design/`, or set `OPENPENCIL_CLI` to an existing CLI entry file.

**Do not run `tools/legacy/seed-icons.mjs`.** This historical initializer replaces a working-directory-relative `icons/` folder with an older, single-style set.
