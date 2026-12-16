# Iconify + Tailwind CSS

`@pixel-me/icon/tailwind` 通过 `@iconify/tailwind` 加载两套本地图标集。Tailwind 在构建时为扫描到的图标类生成 CSS 遮罩，浏览器只需加载编译后的 CSS。

<!-- quick-start -->
## 快速接入 · Tailwind CSS

在已有 Tailwind 项目中，按版本选择一种方式注册插件，并在应用入口引入全局 CSS。Next.js App Router 项目在根布局中引入。

```sh
npm install -D @pixel-me/icon @iconify/tailwind@^1.2.0
```

### Tailwind CSS 4

Tailwind 4 在全局 CSS 中注册插件。

```css
@import "tailwindcss";
@plugin "@pixel-me/icon/tailwind";
```

### Tailwind CSS 3.4

将以下配置合并到 `tailwind.config.cjs`，保留已有插件和扫描路径。全局 CSS 需包含 `@tailwind components;` 和 `@tailwind utilities;`。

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

JSX 使用 `className`。静态图标可直接放在服务端组件中。字号控制图标尺寸，颜色继承自文字。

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

把完整类名写在 Tailwind 能扫描到的映射表里。运行时拼接图标名可能导致样式缺失。使用 Next.js App Router 时，将交互按钮放在独立的客户端组件文件中。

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

新建的命令行项目先运行 `npm install -D tailwindcss@^4 @tailwindcss/cli@^4`，然后在 `input.css` 中加载插件。

将下方的 HTML 示例写入 `index.html` 后，运行 `npx @tailwindcss/cli -i ./input.css -o ./output.css`。

### CLI 3.4

新建的命令行项目先运行 `npm install -D tailwindcss@^3.4`。在 `tailwind.config.cjs` 中注册插件，并将所有使用图标类的模板路径加入 `content`。

```css
@tailwind components;
@tailwind utilities;
```

将下方的 HTML 示例写入 `index.html` 后，运行 `npx tailwindcss -i ./input.css -o ./output.css`。

## 使用图标类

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

- 用**两个连字符**分隔图标集前缀和图标名。例如 `pixel-me-icon:home` 对应 `icon-[pixel-me-icon--home]`。
- 遮罩的宽高均为 `1em`，颜色继承 `currentColor`。用字号控制大小，用文字颜色控制图标颜色。
- 在 Tailwind 扫描的源文件中写出完整类名。切换状态时可以使用 `open ? 'icon-[pixel-me-icon--chevron-up]' : 'icon-[pixel-me-icon--chevron-down]'`。动态拼接类名可能导致生成的 CSS 缺少对应样式。
- 如果图标显示为空白，请确认页面已加载输出样式表，Tailwind 已扫描模板，且网站的内容安全策略允许遮罩使用 SVG 数据 URL。需要在运行时指定任意图标名时，请使用 [Iconify](iconify.md)。
