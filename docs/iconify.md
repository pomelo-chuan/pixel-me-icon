# Iconify for Web

Use a local Iconify collection when your application chooses icons by name at runtime. For CSS classes generated at build time, see [Iconify + Tailwind CSS](tailwind.md).

| Style | Package import | Iconify name |
| --- | --- | --- |
| Pixel | `pixel-icon/iconify/pixel.json` | `pixel-icon:chevron-down` |
| Smooth | `pixel-icon/iconify/smooth.json` | `pixel-icon-smooth:chevron-down` |

## Install the local package

From the Pixel Icon checkout, build and pack the current source with Node.js 20 or later.

```sh
npm run build
npm pack
```

In your Web project, install the tarball printed by `npm pack` and Iconify's official element. Adjust the path and filename to match your checkout.

```sh
npm install ../pixel-icon/pixel-icon-1.1.0.tgz iconify-icon@^3
```

## Register the collections

In a browser entry point with bundler support for JSON imports, register each style once before rendering your UI. Omit the unused import and registration if you only need one style. Importing a collection includes all 166 icons in that style.

```js
import { addCollection } from 'iconify-icon'
import pixel from 'pixel-icon/iconify/pixel.json'
import smooth from 'pixel-icon/iconify/smooth.json'

addCollection(pixel)
addCollection(smooth)
```

Use the full `prefix:name` in the `icon` attribute. The collections are local, so registered names resolve without an Iconify API request. The public Iconify API alone cannot supply these files.

```html
<button type="button" aria-label="Home">
  <iconify-icon icon="pixel-icon:home" width="32" aria-hidden="true"></iconify-icon>
</button>
<button type="button">
  More
  <iconify-icon icon="pixel-icon-smooth:chevron-down" width="16" aria-hidden="true"></iconify-icon>
</button>
```

Set CSS `color` on the element or a parent to tint the icon. Both styles use `currentColor`. Give icon-only controls an accessible name and hide decorative icons from screen readers.

## Static sites

You can also serve Iconify from your own site without a bundler. Copy `node_modules/iconify-icon/dist/iconify-icon.mjs` and the checkout's `dist/iconify/pixel.json` into your site's `assets/` directory. Serve both files over HTTP with the correct JavaScript and JSON MIME types. Register the data before assigning the icon name.

```html
<button type="button" aria-label="Home">
  <iconify-icon id="home-icon" width="32" aria-hidden="true"></iconify-icon>
</button>
<script type="module">
  import { addCollection } from './assets/iconify-icon.mjs'
  const response = await fetch('./assets/pixel.json')
  if (!response.ok) throw new Error('Could not load Pixel Icon')
  addCollection(await response.json())
  document.querySelector('#home-icon').setAttribute('icon', 'pixel-icon:home')
</script>
```

If an icon is missing, check the [catalog spelling](catalog.md), confirm the prefix matches the file, and check `getIcon('pixel-icon:home')` from `iconify-icon` after registration. A `null` result means the current registry has no such icon.
