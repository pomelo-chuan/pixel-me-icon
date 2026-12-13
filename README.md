# Pixel Icon

**166 monochrome icons in 15 categories**, each available in Pixel and Smooth styles. Both styles use a 16×16 canvas with a one-unit margin. Pick a name from the [catalog](docs/catalog.md) and use it across Web, iOS and Android.

| Platform | Integration guide | Pixel | Smooth |
| --- | --- | --- | --- |
| Web | [Iconify](docs/iconify.md) | `pixel-icon:home` | `pixel-icon-smooth:home` |
| Web | [Iconify + Tailwind CSS](docs/tailwind.md) | `icon-[pixel-icon--home]` | `icon-[pixel-icon-smooth--home]` |
| iOS | [Swift Package for SwiftUI and UIKit](docs/ios.md) | `PixelIcon(.home)` | `PixelIcon(.home, style: .smooth)` |
| Android | [VectorDrawable for Views and Compose](docs/android.md) | `R.drawable.pi_pixel_home` | `R.drawable.pi_smooth_home` |

**Upgrading an existing website?** The custom `<pixel-icon>` element, root JavaScript and TypeScript exports, standalone SVG files and sprites have been removed. Follow the [migration guide](docs/migration.md) before updating a consumer. The Swift API and original icon identifiers are unchanged.

## Browse the icons

In a checkout, open `preview/index.html` directly or run `npm run preview` and visit `http://127.0.0.1:4390/`. Search by name or category, compare styles on light and dark backgrounds, and click a tile to copy its name. The preview embeds both local Iconify collections.

- **Pixel** uses an integer grid. Sizes of 16, 32 or 48 pixels keep the steps even.
- **Smooth** uses rounded strokes and filled accents. It works well at intermediate sizes such as 20 or 24 pixels.

Both styles inherit color from the consuming UI. Use the [catalog](docs/catalog.md) for names, group membership and the P0–P2 additions. See [migration](docs/migration.md) for the naming history and metadata changes.

## Choose the right files

| Location in the repository | Contents |
| --- | --- |
| `dist/iconify/` | `pixel.json` and `smooth.json`, each with 166 icons |
| `tailwind.cjs` | Tailwind plugin that uses both local Iconify collections |
| `Package.swift`, `Sources/PixelIcon/` | Swift Package with both styles |
| `dist/android/res/drawable/` | 332 XML resources for Android |
| `dist/meta/icons.json` | Internal design metadata for downstream tools |
| `Design/Pixel-Icons.fig`, `Design/Pixel-Icons.png` | OpenPencil master and high-resolution overview |

The npm package contains the Web integrations and guides. Use a repository checkout for the Swift Package, Android resources, design files and preview.

## Build from source

Use Node.js 20 or later. The generators and Node tests run without installing dependencies. Swift tests require an Apple development environment with Swift 5.9 or later.

```sh
npm run validate       # Check names, source data and both styles
npm run build          # Generate collections, drawables, Swift data, metadata and preview
npm run build:preview  # Rebuild the preview from existing Iconify collections
npm test               # Test generated outputs and pixel coverage
swift test             # Run Swift Package tests
npm run verify         # Validate, build and run both test suites
npm pack               # Create a local Web package from the current build
```

For icon changes, follow `AGENTS.md` in the checkout. Edit both styles in `icons/*.json`, update the design order and catalog, then run `npm run design`. Inspect the OpenPencil preview and obtain approval before compiling the change. Design generation requires OpenPencil CLI 0.16, `fc-match` and `hb-subset`.

**Do not run `Tools/seed-icons.mjs`.** This historical initializer clears the icon directory and replaces it with an older, single-style set.
