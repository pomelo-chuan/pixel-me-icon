# Iconify + Tailwind CSS

`pixel-me-icon/tailwind` 透過 `@iconify/tailwind` 載入兩套本地圖示集。建置過程只會針對模板中實際掃描到的圖示類別產生 CSS mask，瀏覽器端只需要載入編譯後的 CSS。

## 安裝

先在 Pixel Me Icon 專案目錄中執行 `npm ci`、`npm run build` 與 `npm pack`。接著在目標專案中安裝產生的套件壓縮檔與 Iconify 外掛（請替換為實際的檔案路徑）：

```sh
npm install -D ../pixel-me-icon/pixel-me-icon-1.1.0.tgz @iconify/tailwind@^1.2.0
```

請依專案使用的 Tailwind 版本選擇對應設定。以下範例皆假設專案根目錄包含 `index.html` 與 `input.css`；若已有現成的建置管線，直接套用至既有設定即可。

## Tailwind CSS 4

若為新建的 CLI 專案，請先執行 `npm install -D tailwindcss@^4 @tailwindcss/cli@^4`，再於 `input.css` 中加入外掛：

```css
@import "tailwindcss";
@plugin "pixel-me-icon/tailwind";
```

加入下方的 HTML 範例後，執行 `npx @tailwindcss/cli -i ./input.css -o ./output.css`。

## Tailwind CSS 3.4

若為新建的 CLI 專案，請先執行 `npm install -D tailwindcss@^3.4`，並在 `tailwind.config.cjs` 中註冊外掛，同時確認 `content` 包含所有使用圖示類別的模板目錄：

```js
module.exports = {
  content: ['./index.html', './src/**/*.{html,js,ts}'],
  plugins: [require('pixel-me-icon/tailwind')],
}
```

在 `input.css` 中引入 `components` 與 `utilities` 圖層：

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
