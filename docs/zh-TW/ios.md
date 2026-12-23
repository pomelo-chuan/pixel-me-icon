# 使用 Swift Package Manager 整合至 iOS

`PixelMeIcon` 套件採用 Swift tools 5.9，支援 iOS 15+、macOS 13+、watchOS 9+ 與 tvOS 16+。SwiftUI 與 UIKit 共用同一份內嵌向量字形資料，Widget 亦可在離線環境下渲染兩種風格。

## 加入套件

在 Xcode 中選擇 **File → Add Package Dependencies**，輸入下方儲存庫網址，在 1.x 系列中選擇 1.3.6 或更新版本。使用 Swift Package Manager 時，請將以下相依套件加入 `Package.swift` 的相依套件清單。

```swift
.package(url: "https://github.com/pomelo-chuan/pixel-me-icon.git", from: "1.3.6")
```

在每個使用圖示的目標的 `dependencies` 中加入以下產品。

```swift
.product(name: "PixelMeIcon", package: "pixel-me-icon")
```

### 本機開發

在 Xcode 中選擇 **File → Add Package Dependencies → Add Local**，並選取包含 `Package.swift` 的 Pixel Me Icon 專案目錄。將 `PixelMeIcon` 函式庫加入 App Target，以及所有會匯入此套件的 Widget Extension。

若在同層目錄的 Swift Package 中引用，請於套件依賴加入 `.package(path: "../pixel-me-icon")`，並在目標的 `dependencies` 中加入 `.product(name: "PixelMeIcon", package: "pixel-me-icon")`。

## SwiftUI

```swift
import SwiftUI
import PixelMeIcon

struct HomeActions: View {
    let goHome: () -> Void

    var body: some View {
        HStack {
            Button(action: goHome) {
                PixelMeIcon(.home, size: 16)
                    .foregroundStyle(.primary)
            }
            .accessibilityLabel("Home")

            PixelMeIcon(.home, size: 32, style: .smooth)
                .foregroundStyle(.blue)
        }
    }
}
```

`PixelMeIcon` 預設使用 `.pixel` 風格，並會將格線單位對齊至實體像素。你可以透過 `size` 指定點數（pt），或省略它並改用 `.frame(width:height:)` 約束大小。例如在 2× 螢幕上指定 20pt 正方形時，每個格線單位會對齊為 2 個實體像素，最終 16pt 的圖案會置中於 20pt 畫框中。若希望尺寸介於格線倍數之間時仍鋪滿畫框（與 UIKit 的 `uiImage` 行為一致），可設定 `pixelSnapped: false`。Smooth 風格採用抗鋸齒圓角路徑。`PixelMeIcon` 預設對無障礙隱藏繪製內容，請為外層控制項加上無障礙標籤，或提供相鄰文字說明語意。

若需要自訂填色，可直接在 SwiftUI 視圖中使用 Shape：

```swift
PixelMeIconShape(.heart, style: .smooth)
    .fill(.red)
    .frame(width: 32, height: 32)
```

## UIKit

```swift
import UIKit
import PixelMeIcon

let imageView = UIImageView()
imageView.image = PixelMeIconGlyph.home.uiImage(size: 32, color: .label, style: .smooth)

let button = UIButton(type: .system)
let image = PixelMeIconGlyph.chevronDown.uiImage(size: 16, color: .black)
button.setImage(image.withRenderingMode(.alwaysTemplate), for: .normal)
button.tintColor = .systemBlue
button.accessibilityLabel = "Show more"
```

`uiImage` 會依指定的點數尺寸點陣化輸出。若希望圖示顏色隨控制項狀態變化，請搭配 `.alwaysTemplate` 使用，並在應用程式內做好標籤在地化。

## 查找字形名稱

`src/icons/` 中的圖示名稱為 kebab-case；Swift 列舉則採用 lowerCamelCase，例如 `chevron-down` 對應 `.chevronDown`，`hours-24` 對應 `.hours24`。可透過 `PixelMeIconGlyph(rawValue: "chevron-down")` 進行可選查詢，或使用 `PixelMeIconGlyph.allCases` 列舉全部圖示。`displayLabel` 屬性仍保留中文中繼資料以維持相容性。
