# 通过 Swift Package Manager 接入 iOS

`PixelMeIcon` 使用 Swift 工具链 5.9，支持 iOS 15+、macOS 13+、watchOS 9+ 和 tvOS 16+。SwiftUI 和 UIKit 共享内嵌的字形数据，桌面小组件也能离线渲染两种风格。

## 添加依赖

在 Xcode 中选择 **File → Add Package Dependencies**，输入下方仓库地址，在 1.x 系列中选择 1.3.4 或更高版本。使用 Swift Package Manager 时，将以下依赖添加到 `Package.swift` 的包依赖列表中。

```swift
.package(url: "https://github.com/pomelo-chuan/pixel-me-icon.git", from: "1.3.4")
```

在每个使用图标的目标的 `dependencies` 中添加以下产品。

```swift
.product(name: "PixelMeIcon", package: "pixel-me-icon")
```

### 本地开发

在 Xcode 中选择 **File → Add Package Dependencies → Add Local**，选中包含 `Package.swift` 的 Pixel Me Icon 仓库目录。将 `PixelMeIcon` 库添加到应用的构建目标，以及每个使用它的小组件扩展目标。

如果你的 Swift 包与本仓库位于同一父目录，在包的依赖列表中添加 `.package(path: "../pixel-me-icon")`，并在使用图标的目标的 `dependencies` 中添加 `.product(name: "PixelMeIcon", package: "pixel-me-icon")`。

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

`PixelMeIcon` 默认使用 `.pixel` 风格，并将网格对齐到物理像素。可以用 `size` 指定尺寸（单位为 pt），也可以省略 `size`，用 `.frame(width:height:)` 限定视图大小。

例如，在 2× 屏幕上，20 pt 的正方形视图每格能容纳 2 个完整的物理像素，因此实际绘图宽高为 16 pt，居中显示。要像 UIKit 的 `uiImage` 一样按指定尺寸铺满视图，可设置 `pixelSnapped: false`。Smooth 风格使用抗锯齿的圆角路径。

屏幕阅读器会跳过 `PixelMeIcon` 绘制的图形。请为外层控件添加无障碍标签，或在旁边用文字说明图标的含义。

需要自定义填充样式时，可直接在 SwiftUI 视图中使用 `PixelMeIconShape`。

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

`uiImage` 按指定的点数将图标栅格化。要让图标随控件的 `tintColor` 变色，请使用 `.alwaysTemplate`。无障碍标签应根据应用语言进行本地化。

## 查找图标

`src/icons/` 中的图标名使用连字符分隔单词，Swift 枚举成员使用小驼峰命名。例如 `chevron-down` 对应 `.chevronDown`，`hours-24` 对应 `.hours24`。按名称查找时，`PixelMeIconGlyph(rawValue: "chevron-down")` 返回可选值。使用 `PixelMeIconGlyph.allCases` 可遍历全部图标。为兼容已有应用，`displayLabel` 属性保留了中文标签。
