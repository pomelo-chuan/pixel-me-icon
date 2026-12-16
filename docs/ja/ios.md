# Swift Package Manager での iOS 導入

`PixelMeIcon` パッケージは Swift tools 5.9 を使用し、iOS 15+・macOS 13+・watchOS 9+・tvOS 16+ に対応します。SwiftUI と UIKit は同じ埋め込みグリフデータを共有しており、Widget でもオフラインで両スタイルを描画できます。

## パッケージを追加する

Xcode の **File → Add Package Dependencies** で下記の URL を入力し、1.3.2 以降の 1.x を選択します。Swift Package Manager では次の依存関係を追加します。

```swift
.package(url: "https://github.com/pomelo-chuan/pixel-me-icon.git", from: "1.3.2")
```

利用する各ターゲットの `dependencies` に次の製品を追加します。

```swift
.product(name: "PixelMeIcon", package: "pixel-me-icon")
```

### ローカル開発

Xcode で **File → Add Package Dependencies → Add Local** を開き、`Package.swift` を含む Pixel Me Icon のチェックアウトディレクトリを選択します。アプリのターゲットおよびこのパッケージをインポートするすべての Widget Extension に `PixelMeIcon` ライブラリを追加してください。

同一階層の Swift パッケージから参照する場合は、依存関係に `.package(path: "../pixel-me-icon")` を追加し、ターゲットの `dependencies` に `.product(name: "PixelMeIcon", package: "pixel-me-icon")` を指定します。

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

`PixelMeIcon` のデフォルトは `.pixel` スタイルで、グリッド単位を物理ピクセルへスナップします。`size` をポイントで指定するか、省略して `.frame(width:height:)` でサイズを制約できます。たとえば 2× 画面で 20pt の正方形を指定すると、1 グリッド単位が 2 物理ピクセルに揃い、16pt の描画が 20pt の枠内中央に配置されます。グリッドの倍数以外のサイズでも UIKit の `uiImage` のように枠全体へ広げたい場合は `pixelSnapped: false` を指定してください。Smooth スタイルはアンチエイリアス付きの丸みあるパスを使用します。`PixelMeIcon` 自体はアクセシビリティから隠されているため、親コントロールにアクセシビリティラベルを設定するか隣接テキストを添えてください。

カスタムの塗りつぶしを行う場合は、SwiftUI ビュー内で Shape を使用します。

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

`uiImage` は指定したポイントサイズでラスタライズされます。コントロールに応じて色を変えたい場合はテンプレート画像（`.alwaysTemplate`）として利用し、アクセシビリティラベルはアプリ側でローカライズしてください。

## グリフ名を探す

`src/icons/` のアイコン名は kebab-case、Swift の enum ケースは lowerCamelCase です（例：`chevron-down` → `.chevronDown`、`hours-24` → `.hours24`）。文字列からの検索には `PixelMeIconGlyph(rawValue: "chevron-down")`、全一覧の列挙には `PixelMeIconGlyph.allCases` を使用します。互換性のため `displayLabel` プロパティは中国語メタデータを保持しています。
