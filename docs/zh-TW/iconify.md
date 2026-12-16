# Web 端使用 Iconify

當應用程式需要在執行階段依名稱動態選擇圖示時，請使用本地 Iconify 圖示集。若希望在建置階段產生靜態 CSS 類別，請參閱 [Iconify + Tailwind CSS](tailwind.md)。

| 風格 | 套件匯入路徑 | Iconify 名稱 |
| --- | --- | --- |
| Pixel | `@pixel-me/icon/iconify/pixel.json` | `pixel-me-icon:chevron-down` |
| Smooth | `@pixel-me/icon/iconify/smooth.json` | `pixel-me-icon-smooth:chevron-down` |

## 透過 npm 安裝

```sh
npm install @pixel-me/icon iconify-icon@^3
```

## 獨立 SVG 檔案

從 1.3.2 起，每個圖示都提供 16×16 的 SVG 檔案。可透過支援 SVG 的打包工具匯入，也可直接從安裝目錄複製。

| 樣式 | 匯入路徑 | npm 套件內路徑 |
| --- | --- | --- |
| Pixel | `@pixel-me/icon/svg/pixel/home.svg` | `dist/svg/pixel/home.svg` |
| Smooth | `@pixel-me/icon/svg/smooth/home.svg` | `dist/svg/smooth/home.svg` |

將 `home` 換成任意圖示名稱。內嵌 SVG 透過 `currentColor` 繼承文字顏色。使用 `<img>` 載入的 SVG 不會繼承頁面的文字顏色。

## 註冊圖示集

在支援 JSON 匯入的打包工具環境中，於瀏覽器進入點渲染 UI 之前註冊所需的風格。若只需要其中一種風格，可省略另一種的匯入與註冊。匯入單一圖示集會包含該風格的全部圖示。

```js
import { addCollection } from 'iconify-icon'
import pixel from '@pixel-me/icon/iconify/pixel.json'
import smooth from '@pixel-me/icon/iconify/smooth.json'

addCollection(pixel)
addCollection(smooth)
```

在 `icon` 屬性中使用完整的 `prefix:name` 格式。圖示集完全位於本地，因此已註冊的名稱不需要向 Iconify API 發出網路請求；公開的 Iconify API 本身也不會提供這些檔案。

```html
<button type="button" aria-label="Home">
  <iconify-icon icon="pixel-me-icon:home" width="32" aria-hidden="true"></iconify-icon>
</button>
<button type="button">
  More
  <iconify-icon icon="pixel-me-icon-smooth:chevron-down" width="16" aria-hidden="true"></iconify-icon>
</button>
```

在元件本身或父層元素上設定 CSS `color` 即可改變圖示顏色，兩種風格皆使用 `currentColor`。純圖示按鈕請提供無障礙名稱，並將裝飾性圖示對螢幕閱讀器隱藏。

## 擷取子集

若在建置階段即已確定需要哪些圖示名稱，可在專案目錄中產生更小的 Iconify 圖示集。請將輸出檔案放在 `dist/` 之外。此指令僅會向標準輸出印出 JSON，若包含不存在的名稱則會回傳錯誤並結束。

```sh
npm run --silent subset -- pixel home clock settings > selected-pixel.json
npm run --silent subset -- smooth home chevron-down > selected-smooth.json
```

使用相同的 `addCollection` 呼叫註冊產生的檔案。每個子集檔案都會保留原始的 `prefix` 與尺寸，並自動去除重複名稱、移除未使用的圖形資料與分類中繼資料。請確保包含應用程式在執行階段可能選取的所有名稱。

如果消費端專案本身具有 Node 建置流程，可將 `@iconify/utils` 安裝為開發依賴，並在建置腳本中執行以下程式：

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

在瀏覽器端僅匯入產生後的子集檔案。若先匯入完整圖示集再於瀏覽器中篩選，仍會下載完整檔案。

## 靜態網站

你也可以在不使用打包工具的情況下，直接由自己的網站託管 Iconify。將 `node_modules/iconify-icon/dist/iconify-icon.mjs` 與`node_modules/@pixel-me/icon/dist/iconify/pixel.json` 複製到網站的 `assets/` 目錄，以正確的 JavaScript 與 JSON MIME 類型透過 HTTP 提供存取，並先註冊資料再指定圖示名稱：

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

若圖示未顯示，請檢查 `src/icons/` 中的圖示拼寫、確認前綴與檔案一致，並在註冊後透過 `iconify-icon` 的 `getIcon('pixel-me-icon:home')` 驗證；回傳 `null` 表示目前註冊表中找不到該圖示。
