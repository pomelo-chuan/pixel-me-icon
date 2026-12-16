# Iconify + Tailwind CSS

`@pixel-me/icon/tailwind` 透過 `@iconify/tailwind` 載入兩套本地圖示集。建置過程只會針對模板中實際掃描到的圖示類別產生 CSS mask，瀏覽器端只需要載入編譯後的 CSS。

<!-- quick-start -->
## 快速上手 · Tailwind CSS

在現有 Tailwind 專案中，依版本選擇一種方式註冊外掛，並在應用程式入口引入全域 CSS。Next.js App Router 專案請在根版面配置中引入。

```sh
npm install -D @pixel-me/icon @iconify/tailwind@^1.2.0
```

### Tailwind CSS 4

Tailwind 4 在全域 CSS 中註冊外掛。

```css
@import "tailwindcss";
@plugin "@pixel-me/icon/tailwind";
```

### Tailwind CSS 3.4

將以下設定合併到 `tailwind.config.cjs`，保留原有外掛與掃描路徑。全域 CSS 需包含 `@tailwind components;` 和 `@tailwind utilities;`。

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

JSX 使用 `className`。靜態圖示可直接放在伺服器元件中。字級控制圖示大小，顏色繼承自文字。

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

在 Tailwind 掃描得到的對照表中寫出完整類別名稱。執行時拼接圖示名稱可能導致樣式遺漏。使用 Next.js App Router 時，請將互動按鈕放在獨立的用戶端元件檔案中。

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

若為新建的 CLI 專案，請先執行 `npm install -D tailwindcss@^4 @tailwindcss/cli@^4`，再於 `input.css` 中加入外掛：

加入下方的 HTML 範例後，執行 `npx @tailwindcss/cli -i ./input.css -o ./output.css`。

### CLI 3.4

若為新建的 CLI 專案，請先執行 `npm install -D tailwindcss@^3.4`，並在 `tailwind.config.cjs` 中註冊外掛，同時確認 `content` 包含所有使用圖示類別的模板目錄：

```css
@tailwind components;
@tailwind utilities;
```

加入下方的 HTML 範例後，執行 `npx tailwindcss -i ./input.css -o ./output.css`。

## 使用產生的類別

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

- 圖示集前綴與圖示名稱之間必須使用**兩個連字號（`--`）**分隔，例如 Iconify 名稱 `pixel-me-icon:home` 會對應為 `icon-[pixel-me-icon--home]`。
- 每個 mask 皆為 `1em` 正方形並繼承 `currentColor`，可直接使用字體大小工具類別控制尺寸、使用文字顏色工具類別控制著色。
- 請在被掃描的原始碼中保留完整類別名稱。針對動態狀態，應在完整字面字串之間切換（例如 `open ? 'icon-[pixel-me-icon--chevron-up]' : 'icon-[pixel-me-icon--chevron-down]'`），動態拼接字串片段可能導致類別未被編譯進 CSS。
- 若圖示顯示空白，請確認輸出樣式表已正確載入、模板路徑有被掃描，且網站的 Content Security Policy 允許 mask 使用 SVG data URL。若需要在執行階段任意指定圖示名稱，請改用 [Iconify 執行階段註冊](iconify.md)。
