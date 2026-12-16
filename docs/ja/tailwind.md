# Iconify + Tailwind CSS

`@pixel-me/icon/tailwind` は `@iconify/tailwind` 経由で両方のローカルコレクションを読み込みます。ビルド時にテンプレート内から検出されたアイコンクラスのみ CSS マスクとして出力されるため、ブラウザに必要なのはコンパイル済み CSS のみです。

<!-- quick-start -->
## クイックスタート · Tailwind CSS

既存の Tailwind プロジェクトでバージョンに合う方法を一つ選び、プラグインを登録します。グローバル CSS はアプリの入口で、Next.js App Router ではルートレイアウトで読み込みます。

```sh
npm install -D @pixel-me/icon @iconify/tailwind@^1.2.0
```

### Tailwind CSS 4

Tailwind 4 ではグローバル CSS に登録します。

```css
@import "tailwindcss";
@plugin "@pixel-me/icon/tailwind";
```

### Tailwind CSS 3.4

既存のプラグインとスキャン対象を残して `tailwind.config.cjs` に以下を追加します。グローバル CSS に `@tailwind components;` と `@tailwind utilities;` を含めます。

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

JSX では `className` を使います。静的なアイコンはサーバーコンポーネントでも使えます。サイズはフォントサイズで指定し、色は文字色を継承します。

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

Tailwind がスキャンするファイルに完全なクラス名の対応表を置きます。実行時にクラス名を組み立てると CSS が生成されない場合があります。Next.js App Router では、このボタンを独立したクライアントコンポーネントにします。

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

新規の CLI プロジェクトでは `npm install -D tailwindcss@^4 @tailwindcss/cli@^4` を実行し、`input.css` にプラグインを追加します。

後述の HTML を追加したら、`npx @tailwindcss/cli -i ./input.css -o ./output.css` を実行します。

### CLI 3.4

新規の CLI プロジェクトでは `npm install -D tailwindcss@^3.4` を実行し、`tailwind.config.cjs` にプラグインを登録します。アイコンクラスを使用するすべてのテンプレートディレクトリを `content` に含めてください。

```css
@tailwind components;
@tailwind utilities;
```

後述の HTML を追加したら、`npx tailwindcss -i ./input.css -o ./output.css` を実行します。

## 生成されたクラスを使う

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

- コレクションのプレフィックスとアイコン名は **ハイフン 2 つ（`--`）** で区切ります。Iconify 名 `pixel-me-icon:home` は `icon-[pixel-me-icon--home]` になります。
- 各マスクは `1em` の正方形で `currentColor` を継承します。サイズはフォントサイズユーティリティ、色はテキストカラーユーティリティで指定します。
- スキャン対象のソースファイルには完全なクラス名を記述してください。動的に切り替える場合は `open ? 'icon-[pixel-me-icon--chevron-up]' : 'icon-[pixel-me-icon--chevron-down]'` のように完全な文字列リテラルを選択します。文字列結合で組み立てると CSS に出力されないことがあります。
- アイコンが表示されない場合は、出力 CSS の読み込み・スキャン対象パス・および CSP がマスク用の SVG データ URL を許可しているか確認してください。実行時に任意のアイコン名を指定したい場合は [Iconify でのランタイム登録](iconify.md) を使用してください。
