# Pixel Me Icon

235 monochrome icons in 18 categories. Each icon comes in Pixel and Smooth styles on a 16×16 canvas. Use the same names across Web, iOS and Android.

[Browse icons](https://icon.pixel-me.cc/icons/) · [Documentation](https://icon.pixel-me.cc/docs/) · [简体中文](https://icon.pixel-me.cc/zh-CN/docs/) · [繁體中文](https://icon.pixel-me.cc/zh-TW/docs/) · [日本語](https://icon.pixel-me.cc/ja/docs/)

[![Pixel and Smooth icons](https://icon.pixel-me.cc/share.png)](https://icon.pixel-me.cc/icons/)

## Iconify

```sh
npm install @pixel-me/icon iconify-icon@^3
```

Register the collections once in a browser entry point that supports JSON imports.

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

## Tailwind CSS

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
```

See the [Tailwind guide](https://icon.pixel-me.cc/docs/tailwind/) for version 3.4 and Smooth examples.

## Native apps

- [SwiftUI and UIKit](https://icon.pixel-me.cc/docs/ios/) — Add `https://github.com/pomelo-chuan/pixel-me-icon.git` in Xcode and select the `PixelMeIcon` product. Use `PixelMeIcon(.home)` or `PixelMeIcon(.home, style: .smooth)`.
- [Android Views and Compose](https://icon.pixel-me.cc/docs/android/) — Copy the XML files from `dist/android/res/drawable/` into your app or build the AAR. Use `R.drawable.pixel_me_icon_home` or `R.drawable.pixel_me_icon_smooth_home`.

## Upgrading and contributing

Moving from `<pixel-icon>`, root JavaScript imports or SVG sprites? Follow the [migration guide](https://icon.pixel-me.cc/docs/migration/).

[Request an icon or report a bug](https://github.com/pomelo-chuan/pixel-me-icon/issues/new/choose) · [Contributing](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/CHANGELOG.md)

## License

The project’s original icons, design sources and code are available under the [MIT License](https://github.com/pomelo-chuan/pixel-me-icon/blob/main/LICENSE). Brand names and logos belong to their respective owners.
