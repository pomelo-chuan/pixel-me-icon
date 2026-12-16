# Iconify + Tailwind CSS

`@pixel-me/icon/tailwind` loads both local collections through `@iconify/tailwind`. The build emits CSS masks for the icon classes Tailwind finds in your templates. The browser needs only your compiled CSS.

<!-- quick-start -->
## Quick Start · Tailwind CSS

Use your existing Tailwind build. Register the plugin once for your version and load the global CSS in your app. In Next.js App Router, import it in the root layout.

```sh
npm install -D @pixel-me/icon @iconify/tailwind@^1.2.0
```

### Tailwind CSS 4

Use the global CSS file for Tailwind 4.

```css
@import "tailwindcss";
@plugin "@pixel-me/icon/tailwind";
```

### Tailwind CSS 3.4

Merge these entries into `tailwind.config.cjs` and keep your existing plugins and scan paths. Include `@tailwind components;` and `@tailwind utilities;` in the global CSS.

```js
module.exports = {
  content: ['./index.html', './{src,app,pages,components}/**/*.{html,js,ts,jsx,tsx,mdx}'],
  plugins: [require('@pixel-me/icon/tailwind')],
}
```

### HTML

```html
<span class="icon-[pixel-me-icon--home] text-[16px]" aria-hidden="true"></span>
```

### React / Next.js

Use `className` in JSX. A static icon works in a Server Component. Size the icon with font size and tint it with the inherited text color.

```jsx
export function HomeLink() {
  return (
    <a href="/">
      <span className="icon-[pixel-me-icon-smooth--home] text-[24px]" aria-hidden="true" />
      Home
    </a>
  )
}
```

Keep complete classes in a map that Tailwind scans. Interpolating an icon name into a class can omit its CSS. In Next.js App Router, put this interactive button in its own client file.

```jsx
'use client'

import { useState } from 'react'

const icons = {
  idle: 'icon-[pixel-me-icon--star]',
  saved: 'icon-[pixel-me-icon--star-filled]',
}

export default function FavoriteButton() {
  const [saved, setSaved] = useState(false)
  return (
    <button type="button" aria-label="Favorite" aria-pressed={saved}
      onClick={() => setSaved(value => !value)}>
      <span aria-hidden="true" className={saved ? icons.saved : icons.idle} />
    </button>
  )
}
```
<!-- /quick-start -->

## Tailwind CLI

### CLI 4

For a new CLI project, run `npm install -D tailwindcss@^4 @tailwindcss/cli@^4`. Add the plugin to `input.css`.

After adding the HTML below, run `npx @tailwindcss/cli -i ./input.css -o ./output.css`.

### CLI 3.4

For a new CLI project, run `npm install -D tailwindcss@^3.4`. Register the plugin in `tailwind.config.cjs`. Include every template directory that contains icon classes in `content`.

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

- Separate the collection prefix and icon name with **two hyphens**. The Iconify name `pixel-me-icon:home` becomes `icon-[pixel-me-icon--home]`.
- Each mask is `1em` square and inherits `currentColor`. Use a font-size utility for its size and a text-color utility for its tint.
- Keep complete classes in scanned source files. For a dynamic state, choose between literal strings such as `open ? 'icon-[pixel-me-icon--chevron-up]' : 'icon-[pixel-me-icon--chevron-down]'`. Building the class from fragments can leave it out of the CSS.
- If the icon is blank, check that the output stylesheet is loaded, the template is scanned, and your site's content security policy permits SVG data URLs for masks. For arbitrary names supplied at runtime, use [Iconify registration](iconify.md).
