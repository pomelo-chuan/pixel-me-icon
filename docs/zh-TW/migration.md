# 遷移指南

## 從 1.3.5 升級至 1.3.6

Pixel 和 Smooth 均在 `holiday` 分類中新增 24 個聖誕節與冬日節日圖示，既有名稱與匯入路徑維持不變。使用新圖示時，請重新產生自訂 Iconify 子集並更新複製到 Android 專案中的資源。Swift 中列舉所有 `PixelMeIconGlyph` 案例的 `switch` 需處理新增的列舉值。

## 從 1.3.4 升級至 1.3.5

Pixel 和 Smooth 均在 `travel` 分類中新增 36 個旅遊與交通圖示，既有名稱與匯入路徑維持不變。使用新圖示時，請重新產生自訂 Iconify 子集並更新複製到 Android 專案中的資源。Swift 中列舉所有 `PixelMeIconGlyph` 案例的 `switch` 需處理新增的列舉值。

## 從 1.3.3 升級至 1.3.4

Pixel 和 Smooth 均新增 77 個天氣與生活類圖示，既有名稱與匯入路徑維持不變。使用新圖示時，請重新產生自訂 Iconify 子集並更新複製到 Android 專案中的資源。Swift 中列舉所有 `PixelMeIconGlyph` 案例的 `switch` 需處理新增的列舉值。

## 從 1.3.2 升級至 1.3.3

Pixel 和 Smooth 均新增 58 個圖示，既有名稱與匯入路徑維持不變。使用新圖示時，請重新產生自訂 Iconify 子集並更新複製到 Android 專案中的資源。Swift 中列舉所有 `PixelMeIconGlyph` 案例的 `switch` 需處理新增的列舉值。

## 從 1.3.1 升級至 1.3.2

新增 43 個 AI 品牌圖示，均提供 Pixel 和 Smooth 兩種樣式。既有 Iconify 前綴與匯入路徑維持不變。若要使用新圖示，請重新產生自訂子集並更新複製到 Android 專案中的資源。Swift 中列舉所有 `PixelMeIconGlyph` 案例的 `switch` 需處理新增的列舉值。

## 從 1.2 升級至 1.3

原有圖示名稱全數保留。將 `@pixel-me/icon` 或 Swift 套件更新至 1.3.0。Android 專案請替換 AAR 或更新使用的 XML 檔案。若使用自訂 Iconify 子集，請重新產生子集以加入新圖示。

請檢查 `eye`、`eye-off`、`key`、`pin-off` 和像素版 `heart` 的視覺快照。閉眼圖示已移除斜線，改用三根睫毛。

## Web 發行方式變更

Iconify 現為 Web 端圖示的唯一來源。若需要在執行階段動態選擇名稱，請採用 [Iconify 執行階段註冊](iconify.md)；若類別名稱可在建置期靜態掃描，請採用 [Tailwind CSS](tailwind.md)。在移除舊版線上 bundle 之前，請先一起安裝新資源並更新模板。

| 舊版整合方式 | 新版替代方案 |
| --- | --- |
| `dist/web/pixel-icon.min.js` 與 `<pixel-icon name="home">` | 使用 Iconify 註冊 `pixel.json`，改用 `<iconify-icon icon="pixel-me-icon:home"></iconify-icon>`。靜態網站可自行託管 Iconify 與 JSON 檔案。 |
| `variant="smooth"` | 註冊 `smooth.json` 並使用 `pixel-me-icon-smooth:home`。 |
| `size` 與 `label` 屬性 | 在 Iconify 元素上改用 `width`，並在父層控制項上提供無障礙名稱。 |
| 根路徑 JavaScript 匯入、具名字形、`registerPixelIcon`、`renderSvg` 與內附 TypeScript 型別宣告 | 匯入 [Iconify 指南](iconify.md) 中列出的 JSON 子路徑，使用 `addCollection` 註冊並透過 Iconify 自身 API 渲染。將 `chevronDown` 等駝峰命名改為 `chevron-down`。 |
| `dist/svg/`、`dist/svg-smooth/` 內的獨立 SVG 檔案，或對 `dist/sprite/` 的 `<use>` 引用 | 從 1.3.2 起可從 `dist/svg/pixel/` 或 `dist/svg/smooth/` 複製單一檔案。請將 sprite 引用改為 Iconify 元素或 Tailwind 圖示類別。 |

npm 套件僅匯出 `@pixel-me/icon/iconify/pixel.json`、`@pixel-me/icon/iconify/smooth.json` 與 `@pixel-me/icon/tailwind`。Swift Package 已從 `PixelIcon`（`PixelIcon`、`PixelIconGlyph`、`PixelIconShape`、`PixelIconStyle`）更名為 `PixelMeIcon`（`PixelMeIcon`、`PixelMeIconGlyph`、`PixelMeIconShape`、`PixelMeIconStyle`）。Android Drawable 則改採 `pixel_me_icon_` 與 `pixel_me_icon_smooth_` 前綴，命名空間為 `io.github.pomelochuan.pixelmeicon`（詳見 [Android 指南](android.md)）。

## 命名調整

原本 61 個圖示識別符與 Swift case 均維持不變。在擴充圖示目錄前，有三個提案名稱經過修訂，目前僅提供最終名稱：

| 提案名稱 | 最終名稱 | 原因 |
| --- | --- | --- |
| `x-circle` | `close-circle` | 與 `close` 保持一致。 |
| `repeat` | `repeat-all` | 與 `repeat-one` 成對，並避開 Swift 保留字。 |
| `radio` | `radio-checked` | 明確表示單選控制項的已選取狀態。 |

## 中繼資料變更

若你的應用程式會索引在地化標籤或依分類篩選，請從目前的中繼資料重新建立索引。請一律以穩定的 `name` 作為識別符，並依應用程式的語言與語境提供無障礙描述。

### 已更新的標籤

擴充期間共修訂了 50 個中文 `label`，使其獨立於原始應用程式情境而能準確描述圖形本身。這些值仍保留在 `dist/meta/icons.json` 與 Swift 的 `displayLabel` 中，受影響的圖示如下：

`app-grid`, `ellipsis`, `check`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `caret-up`, `caret-down`, `arrow-up-right`, `undo`, `layers`, `search`, `eye`, `refresh`, `swap`, `help`, `loading-ring`, `license`, `clock`, `calendar`, `play`, `pause`, `shuffle`, `music`, `volume`, `vibrate`, `settings`, `globe`, `monitor`, `screensaver`, `lightbulb`, `lock`, `scene`, `sun`, `moon`, `location`, `mountain`, `altitude`, `ruler`, `chart-line`, `trending-up`, `coins`, `percent`, `hash`, `heart`, `star`, `sparkle`, `paw`, `trophy`。

### 分類調整

以下 54 個圖示更換了所屬 `group`，請依對照表更新已儲存的篩選條件：

| 舊分類 | 現有分類 | 圖示名稱 |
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
