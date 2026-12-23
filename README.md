# Pixel Me Icon

Pixel Me Icon is a free, open-source library of **16×16 pixel art icons** for Web, iOS and Android. Each monochrome icon comes in Pixel and Smooth styles and keeps the same name across platforms.

[![npm version](https://img.shields.io/npm/v/@pixel-me/icon)](https://www.npmjs.com/package/@pixel-me/icon)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/LICENSE)

Copy an SVG from the icon browser or use the library with Iconify, Tailwind CSS, SwiftUI, UIKit or Android VectorDrawable.

[Browse icons](https://icon.pixel-me.cc/icons/) · [npm package](https://www.npmjs.com/package/@pixel-me/icon) · [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases)

Docs · [English](https://icon.pixel-me.cc/docs/) · [简体中文](https://icon.pixel-me.cc/zh-CN/docs/) · [繁體中文](https://icon.pixel-me.cc/zh-TW/docs/) · [日本語](https://icon.pixel-me.cc/ja/docs/)

<p align="center">
  <a href="https://icon.pixel-me.cc/icons/"><img src="docs/cards/01-icons.png" width="19%" alt="Pixel and Smooth icons side by side on a dark grid"></a>
  <a href="https://icon.pixel-me.cc/icons/"><img src="docs/cards/02-styles.png" width="19%" alt="Pixel and Smooth versions of the same four icons"></a>
  <a href="https://icon.pixel-me.cc/docs/"><img src="docs/cards/03-platforms.png" width="19%" alt="One icon library for Web, iOS and Android"></a>
  <a href="https://icon.pixel-me.cc/icons/"><img src="docs/cards/04-grid.png" width="19%" alt="A rocket icon enlarged to show its 16×16 pixel grid"></a>
  <a href="https://icon.pixel-me.cc/icons/"><img src="docs/cards/05-player.png" width="19%" alt="Pixel icons used as music player controls"></a>
</p>

## What's new in 1.3.6

Version 1.3.6 adds 24 Christmas and winter holiday icons in the new `holiday` group, including trees, Santa, ornaments, wreaths, sleighs and winter accessories. The catalog now includes 643 icons in both Pixel and Smooth.

See the [changelog](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/CHANGELOG.md) for upgrade notes.

## Web

The npm package `@pixel-me/icon` includes two local Iconify collections, standalone SVGs and a Tailwind CSS plugin. Use [Iconify](#iconify) to choose icons by name at runtime or [Tailwind CSS](#tailwind-css) to generate CSS for the icons in your templates.

For individual files, resolve `@pixel-me/icon/svg/pixel/home.svg` or `@pixel-me/icon/svg/smooth/home.svg` with your bundler. Inline the SVG to inherit the surrounding text color.

| Style | Iconify name | Tailwind class |
| --- | --- | --- |
| Pixel | `pixel-me-icon:home` | `icon-[pixel-me-icon--home]` |
| Smooth | `pixel-me-icon-smooth:home` | `icon-[pixel-me-icon-smooth--home]` |

### Iconify

```sh
npm install @pixel-me/icon iconify-icon@^3
```

Register each style you use once in a browser entry point that supports JSON imports. Registered icons resolve locally without a request to the Iconify API.

```js
import { addCollection } from 'iconify-icon'
import pixel from '@pixel-me/icon/iconify/pixel.json'
import smooth from '@pixel-me/icon/iconify/smooth.json'

addCollection(pixel)
addCollection(smooth)
```

```html
<iconify-icon icon="pixel-me-icon:home" width="32" aria-hidden="true"></iconify-icon>
<iconify-icon icon="pixel-me-icon-smooth:home" width="24" aria-hidden="true"></iconify-icon>
```

Set CSS `color` to tint either style. Use multiples of 16 for crisp Pixel edges. Import only the styles you need or [extract a subset](https://icon.pixel-me.cc/docs/iconify/#extract-a-subset) at build time.

### Tailwind CSS

In an existing Tailwind CSS 4 project, install the plugin and register it in your stylesheet.

```sh
npm install -D @pixel-me/icon @iconify/tailwind@^1.2.0
```

```css
@import "tailwindcss";
@plugin "@pixel-me/icon/tailwind";
```

```html
<span class="icon-[pixel-me-icon--home] text-[32px]" aria-hidden="true"></span>
<span class="icon-[pixel-me-icon-smooth--home] text-[24px]" aria-hidden="true"></span>
```

Keep the full class names in your templates so Tailwind can detect them. See the [Tailwind guide](https://icon.pixel-me.cc/docs/tailwind/) for Tailwind CSS 3.4 and CLI setup.

## Native apps

### SwiftUI and UIKit

In Xcode, add `https://github.com/pomelo-chuan/pixel-me-icon.git` as a package dependency starting at `1.3.6` and select the `PixelMeIcon` product. In SwiftUI, use `PixelMeIcon(.home)` or `PixelMeIcon(.home, style: .smooth)`. See the [iOS guide](https://icon.pixel-me.cc/docs/ios/) for UIKit and Swift Package Manager examples.

### Android Views and Compose

Download the AAR for the full library or the resource ZIP for individual icons from [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases/latest). For the ZIP, copy the XML files you need from `res/drawable/` into `app/src/main/res/drawable/`. Both options expose `R.drawable.pixel_me_icon_home` and `R.drawable.pixel_me_icon_smooth_home`. See the [Android guide](https://icon.pixel-me.cc/docs/android/) for Gradle and Compose examples.

## Upgrading and contributing

Moving from `<pixel-icon>`, root JavaScript imports or SVG sprites? Follow the [migration guide](https://icon.pixel-me.cc/docs/migration/).

[Request an icon or report a bug](https://github.com/pomelo-chuan/pixel-me-icon/issues/new/choose) · [Contributing](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/CHANGELOG.md)

## License

The project’s original icons, design sources and code are available under the [MIT License](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/LICENSE). Brand names and logos belong to their respective owners.
