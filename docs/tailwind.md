# Iconify + Tailwind CSS

`pixel-me-icon/tailwind` loads both local collections through `@iconify/tailwind`. The build emits CSS masks for the icon classes Tailwind finds in your templates. The browser needs only your compiled CSS.

## Install

Run `npm ci`, `npm run build` and `npm pack` in the Pixel Me Icon checkout. In the consuming project, install the resulting tarball and Iconify's plugin. Substitute your actual tarball path.

```sh
npm install -D ../pixel-me-icon/pixel-me-icon-1.1.0.tgz @iconify/tailwind@^1.2.0
```

Choose the setup that matches your Tailwind version. Both examples use `index.html` and `input.css` in the project root. Use your existing build pipeline if you already have one.

## Tailwind CSS 4

For a new CLI project, run `npm install -D tailwindcss@^4 @tailwindcss/cli@^4`. Add the plugin to `input.css`.

```css
@import "tailwindcss";
@plugin "pixel-me-icon/tailwind";
```

After adding the HTML below, run `npx @tailwindcss/cli -i ./input.css -o ./output.css`.

## Tailwind CSS 3.4

For a new CLI project, run `npm install -D tailwindcss@^3.4`. Register the plugin in `tailwind.config.cjs`. Include every template directory that contains icon classes in `content`.

```js
module.exports = {
  content: ['./index.html', './src/**/*.{html,js,ts}'],
  plugins: [require('pixel-me-icon/tailwind')],
}
```

Include the components and utilities layers in `input.css`.

```css
@tailwind components;
@tailwind utilities;
```

After adding the HTML below, run `npx tailwindcss -i ./input.css -o ./output.css`.

## Use the generated classes

```html
<link rel="stylesheet" href="./output.css">
<button type="button" aria-label="Home">
  <span class="icon-[pixel-me-icon--home] text-[32px] text-red-500" aria-hidden="true"></span>
</button>
<button type="button">
  More
  <span class="icon-[pixel-me-icon-smooth--chevron-down] text-[16px]" aria-hidden="true"></span>
</button>
```

- Separate the collection prefix and [icon name](catalog.md) with **two hyphens**. The Iconify name `pixel-me-icon:home` becomes `icon-[pixel-me-icon--home]`.
- Each mask is `1em` square and inherits `currentColor`. Use a font-size utility for its size and a text-color utility for its tint.
- Keep complete classes in scanned source files. For a dynamic state, choose between literal strings such as `open ? 'icon-[pixel-me-icon--chevron-up]' : 'icon-[pixel-me-icon--chevron-down]'`. Building the class from fragments can leave it out of the CSS.
- If the icon is blank, check that the output stylesheet is loaded, the template is scanned, and your site's content security policy permits SVG data URLs for masks. For arbitrary names supplied at runtime, use [Iconify registration](iconify.md).
