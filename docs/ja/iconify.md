# Web 向け Iconify

実行時にアイコン名から動的にアイコンを選択する場合は、ローカルの Iconify コレクションを使用します。ビルド時に静的な CSS クラスを生成したい場合は、[Iconify + Tailwind CSS](tailwind.md) を参照してください。

| スタイル | パッケージインポート | Iconify 名 |
| --- | --- | --- |
| Pixel | `@pixel-me/icon/iconify/pixel.json` | `pixel-me-icon:chevron-down` |
| Smooth | `@pixel-me/icon/iconify/smooth.json` | `pixel-me-icon-smooth:chevron-down` |

## npm からインストールする

```sh
npm install @pixel-me/icon iconify-icon@^3
```

## 個別の SVG ファイル

1.3.2 以降では、すべてのアイコンを 16×16 の SVG ファイルとして利用できます。SVG に対応したバンドラーで読み込むか、インストール先から直接コピーしてください。

| スタイル | インポートパス | npm パッケージ内のパス |
| --- | --- | --- |
| Pixel | `@pixel-me/icon/svg/pixel/home.svg` | `dist/svg/pixel/home.svg` |
| Smooth | `@pixel-me/icon/svg/smooth/home.svg` | `dist/svg/smooth/home.svg` |

`home` は任意のアイコン名に置き換えられます。インライン SVG は `currentColor` で周囲の文字色を継承します。`<img>` で読み込む場合はページの文字色を継承しません。

## コレクションを登録する

JSON インポートに対応したバンドラー環境では、UI をレンダリングする前のエントリーポイントで各スタイルを一度だけ登録します。片方のスタイルのみ必要な場合は、使わない方のインポートと登録を省略できます。1 つのコレクションには、そのスタイルのすべてのアイコンが含まれます。

```js
import { addCollection } from 'iconify-icon'
import pixel from '@pixel-me/icon/iconify/pixel.json'
import smooth from '@pixel-me/icon/iconify/smooth.json'

addCollection(pixel)
addCollection(smooth)
```

`icon` 属性には完全な `prefix:name` を指定します。コレクションはローカルに登録されるため、Iconify の公開 API への通信は発生しません（公開 API からは本ファイルは配信されません）。

```html
<button type="button" aria-label="Home">
  <iconify-icon icon="pixel-me-icon:home" width="32" aria-hidden="true"></iconify-icon>
</button>
<button type="button">
  More
  <iconify-icon icon="pixel-me-icon-smooth:chevron-down" width="16" aria-hidden="true"></iconify-icon>
</button>
```

アイコンの色は要素または親要素の CSS `color` で指定します。両スタイルとも `currentColor` を継承します。アイコンのみのボタンにはアクセシブルな名前を付与し、装飾用のアイコンはスクリーンリーダーから隠してください。

## サブセットを抽出する

使用するアイコン名がビルド時に確定している場合は、チェックアウト内で軽量な Iconify コレクションを生成できます。出力先は `dist/` 外にしてください。このコマンドは JSON のみを標準出力へ書き出し、存在しないアイコン名が含まれる場合はエラーで終了します。

```sh
npm run --silent subset -- pixel home clock settings > selected-pixel.json
npm run --silent subset -- smooth home chevron-down > selected-smooth.json
```

生成したファイルは通常どおり `addCollection` で登録します。元の `prefix` とサイズは保持され、重複名・未使用データ・カタログメタデータは取り除かれます。実行時に選択され得るすべての名前を含めてください。

独自の Node ビルド処理を持つプロジェクトでは、`@iconify/utils` を開発依存としてインストールし、ビルド時に次のように抽出できます。

```js
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { getIcons } from '@iconify/utils'

const require = createRequire(import.meta.url)
const pixel = require('@pixel-me/icon/iconify/pixel.json')
const selected = getIcons(pixel, ['home', 'clock', 'settings'], true)
if (selected.not_found?.length) throw new Error(selected.not_found.join(', '))
writeFileSync('selected-pixel.json', JSON.stringify(selected))
```

ブラウザ側では生成後のファイルだけをインポートしてください。フルコレクションをインポートしてからブラウザ上で絞り込んでも通信量は減りません。

## 静的サイトでの利用

バンドラーを使わずに自前サイトから Iconify を配信することもできます。`node_modules/iconify-icon/dist/iconify-icon.mjs` と`node_modules/@pixel-me/icon/dist/iconify/pixel.json` をサイトの `assets/` ディレクトリに配置し、適切な JavaScript / JSON の MIME タイプで配信してください。`icon` 属性を設定する前にコレクションを登録します。

```html
<button type="button" aria-label="Home">
  <iconify-icon id="home-icon" width="32" aria-hidden="true"></iconify-icon>
</button>
<script type="module">
  import { addCollection } from './assets/iconify-icon.mjs'
  const response = await fetch('./assets/pixel.json')
  if (!response.ok) throw new Error('Could not load Pixel Me Icon')
  addCollection(await response.json())
  document.querySelector('#home-icon').setAttribute('icon', 'pixel-me-icon:home')
</script>
```

アイコンが表示されない場合は、`src/icons/` 内のアイコン名とプレフィックスが一致しているか確認し、登録後に `iconify-icon` の `getIcon('pixel-me-icon:home')` を実行してください。`null` が返る場合は該当アイコンが未登録です。
