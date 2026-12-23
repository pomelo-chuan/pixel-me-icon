# マイグレーションガイド

## 1.3.5 から 1.3.6 への移行

Pixel と Smooth の両方に `holiday` カテゴリのクリスマス・冬イベントアイコン 24 個が加わりました。既存の名前とインポートパスに変更はありません。新しいアイコンを使う場合は、Iconify のカスタムサブセットを再生成し、Android にコピーしたリソースを更新してください。Swift で `PixelMeIconGlyph` を網羅する `switch` には新しいケースを追加してください。

## 1.3.4 から 1.3.5 への移行

Pixel と Smooth の両方に `travel` カテゴリの旅行・交通アイコン 36 個が加わりました。既存の名前とインポートパスに変更はありません。新しいアイコンを使う場合は、Iconify のカスタムサブセットを再生成し、Android にコピーしたリソースを更新してください。Swift で `PixelMeIconGlyph` を網羅する `switch` には新しいケースを追加してください。

## 1.3.3 から 1.3.4 への移行

Pixel と Smooth の両方に天気と暮らしに関する 77 個のアイコンが加わりました。既存の名前とインポートパスに変更はありません。新しいアイコンを使う場合は、Iconify のカスタムサブセットを再生成し、Android にコピーしたリソースを更新してください。Swift で `PixelMeIconGlyph` を網羅する `switch` には新しいケースを追加してください。

## 1.3.2 から 1.3.3 への移行

Pixel と Smooth の両方に 58 個のアイコンが加わりました。既存の名前とインポートパスに変更はありません。新しいアイコンを使う場合は、Iconify のカスタムサブセットを再生成し、Android にコピーしたリソースを更新してください。Swift で `PixelMeIconGlyph` を網羅する `switch` には新しいケースを追加してください。

## 1.3.1 から 1.3.2 への移行

Pixel と Smooth の両方に AI ブランドのアイコンが 43 個加わりました。Iconify のプレフィックスとインポートパスに変更はありません。新しいアイコンを使う場合は、カスタムサブセットを再生成し、Android にコピーしたリソースを更新してください。Swift で `PixelMeIconGlyph` を網羅する `switch` には新しいケースを追加してください。

## 1.2 から 1.3 への移行

既存のアイコン名はすべて引き続き使えます。`@pixel-me/icon` または Swift パッケージを 1.3.0 に更新してください。Android では AAR を差し替えるか、使用中の XML ファイルを更新します。新しいアイコンを使う場合は、カスタム Iconify サブセットを再生成してください。

`eye`、`eye-off`、`key`、`pin-off` と Pixel 版の `heart` のスナップショットを確認してください。閉じた目のアイコンは斜線をなくし、まつ毛を 3 本にしました。

## Web 配布形式の変更

Web 向けアイコンの提供元は Iconify に一本化されました。実行時にアイコン名を選択する場合は [ランタイム登録（Iconify）](iconify.md)、ビルド時に静的に抽出できるクラスを使う場合は [Tailwind CSS](tailwind.md) を選択してください。旧バンドルを削除する前に、新しいアセットの導入とテンプレート更新を同時に行ってください。

| 旧バージョンの利用方法 | 移行先 |
| --- | --- |
| `dist/web/pixel-icon.min.js` と `<pixel-icon name="home">` | Iconify に `pixel.json` を登録し、`<iconify-icon icon="pixel-me-icon:home"></iconify-icon>` を使用します。静的サイトでは Iconify と JSON を自前配信できます。 |
| `variant="smooth"` | `smooth.json` を登録し、`pixel-me-icon-smooth:home` を使用します。 |
| `size` と `label` 属性 | Iconify 要素の `width` を使用し、親コントロールにアクセシブルな名前を付与します。 |
| ルートの JS インポート、名前付きグリフ、`registerPixelIcon`、`renderSvg`、同梱 TypeScript 型定義 | [Iconify ガイド](iconify.md) に記載の JSON サブパスをインポートし、`addCollection` で登録して Iconify の API で描画します。`chevronDown` のようなキャメルケース名は `chevron-down` へ置き換えてください。 |
| `dist/svg/`・`dist/svg-smooth/` の単体 SVG ファイル、または `dist/sprite/` への `<use>` 参照 | 1.3.2 以降では `dist/svg/pixel/` または `dist/svg/smooth/` から個別にコピーできます。スプライト参照は Iconify 要素または Tailwind のアイコンクラスに置き換えてください。 |

npm パッケージが公開するエクスポートは `@pixel-me/icon/iconify/pixel.json`、`@pixel-me/icon/iconify/smooth.json`、`@pixel-me/icon/tailwind` のみです。Swift パッケージは `PixelIcon`（`PixelIcon`、`PixelIconGlyph`、`PixelIconShape`、`PixelIconStyle`）から `PixelMeIcon`（`PixelMeIcon`、`PixelMeIconGlyph`、`PixelMeIconShape`、`PixelMeIconStyle`）へ改名されました。Android Drawable は `pixel_me_icon_` / `pixel_me_icon_smooth_` プレフィックスと名前空間 `io.github.pomelochuan.pixelmeicon` を使用します（詳細は [Android ガイド](android.md)）。

## 命名の見直し

初期の 61 個のアイコン識別子と Swift ケース名は変更されていません。カタログ拡張に先立ち、提案段階の 3 つの名前が次のように確定しました（現在は確定名のみ提供されます）。

| 提案名 | 確定名 | 理由 |
| --- | --- | --- |
| `x-circle` | `close-circle` | `close` と命名を統一するため。 |
| `repeat` | `repeat-all` | `repeat-one` と対にし、Swift の予約語を避けるため。 |
| `radio` | `radio-checked` | ラジオボタンの選択状態を明確に表すため。 |

## メタデータの変更

アプリ側でローカライズ済みラベルの検索やカテゴリ絞り込みを行っている場合は、最新メタデータからインデックスを再構築してください。識別子には常に不変の `name` を用い、アクセシビリティ説明文はアプリの言語・文脈に合わせて設定してください。

### ラベルの更新

拡張時に 50 個の中国語 `label` を、元アプリ固有の文脈に依存せず図形そのものを表す表現へ改訂しました。これらの値は `dist/meta/icons.json` と Swift の `displayLabel` に引き続き含まれます。対象アイコンは以下のとおりです。

`app-grid`, `ellipsis`, `check`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `caret-up`, `caret-down`, `arrow-up-right`, `undo`, `layers`, `search`, `eye`, `refresh`, `swap`, `help`, `loading-ring`, `license`, `clock`, `calendar`, `play`, `pause`, `shuffle`, `music`, `volume`, `vibrate`, `settings`, `globe`, `monitor`, `screensaver`, `lightbulb`, `lock`, `scene`, `sun`, `moon`, `location`, `mountain`, `altitude`, `ruler`, `chart-line`, `trending-up`, `coins`, `percent`, `hash`, `heart`, `star`, `sparkle`, `paw`, `trophy`。

### カテゴリの変更

以下の 54 個のアイコンで所属 `group` が変更されました。保存済みのフィルタ条件は次の対応表に合わせて更新してください。

| 旧カテゴリ | 現カテゴリ | アイコン名 |
| --- | --- | --- |
| `audio` | `media` | `music`, `vibrate`, `volume` |
| `finance` | `navigation` | `caret-down`, `caret-up` |
| `game` | `editing` | `layers` |
| `game` | `marks` | `star` |
| `game` | `media` | `pause`, `play`, `shuffle` |
| `general` | `communication` | `email` |
| `general` | `files` | `license` |
| `general` | `finance` | `hash` |
| `general` | `marks` | `heart`, `sparkle` |
| `general` | `navigation` | `app-grid` |
| `general` | `status` | `help` |
| `general` | `system` | `globe`, `lightbulb`, `lock` |
| `general` | `time` | `date-format` |
| `general` | `view` | `eye` |
| `navigation` | `editing` | `backspace`, `undo` |
| `navigation` | `status` | `loading-ring` |
| `navigation` | `view` | `refresh`, `search`, `swap` |
| `settings` | `appearance` | `scene` |
| `settings` | `data` | `chart-line`, `trending-up` |
| `settings` | `finance` | `coins`, `percent` |
| `settings` | `game` | `paw` |
| `settings` | `nature` | `altitude`, `barometer`, `location`, `mountain`, `ruler` |
| `settings` | `time` | `calendar`, `clock`, `hours-24` |
| `theme` | `appearance` | `moon`, `sun` |
| `theme` | `navigation` | `arrow-up-right` |
| `theme` | `system` | `monitor`, `screensaver`, `settings` |
| `utility` | `editing` | `eraser` |
| `utility` | `finance` | `divide`, `equals`, `minus`, `plus` |
| `utility` | `navigation` | `ellipsis` |
