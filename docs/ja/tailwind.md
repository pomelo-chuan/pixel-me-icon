# Iconify + Tailwind CSS

`pixel-me-icon/tailwind` は `@iconify/tailwind` 経由で両方のローカルコレクションを読み込みます。ビルド時にテンプレート内から検出されたアイコンクラスのみ CSS マスクとして出力されるため、ブラウザに必要なのはコンパイル済み CSS のみです。

## インストール

Pixel Me Icon のチェックアウトディレクトリで `npm ci`、`npm run build`、`npm pack` を実行します。その後、利用側プロジェクトで生成された tarball と Iconify プラグインをインストールします（パスは環境に合わせて置き換えてください）。

```sh
npm install -D ../pixel-me-icon/pixel-me-icon-1.1.0.tgz @iconify/tailwind@^1.2.0
```

使用中の Tailwind バージョンに合わせて設定を選択してください。以下の例ではプロジェクトルートに `index.html` と `input.css` がある構成を想定しています。既存のビルドパイプラインがある場合はそのまま組み込んでください。

## Tailwind CSS 4

新規の CLI プロジェクトでは `npm install -D tailwindcss@^4 @tailwindcss/cli@^4` を実行し、`input.css` にプラグインを追加します。

```css
@import "tailwindcss";
@plugin "pixel-me-icon/tailwind";
```

後述の HTML を追加したら、`npx @tailwindcss/cli -i ./input.css -o ./output.css` を実行します。

## Tailwind CSS 3.4

新規の CLI プロジェクトでは `npm install -D tailwindcss@^3.4` を実行し、`tailwind.config.cjs` にプラグインを登録します。アイコンクラスを使用するすべてのテンプレートディレクトリを `content` に含めてください。

```js
module.exports = {
  content: ['./index.html', './src/**/*.{html,js,ts}'],
  plugins: [require('pixel-me-icon/tailwind')],
}
```

`input.css` に `components` と `utilities` レイヤーを記述します。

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
