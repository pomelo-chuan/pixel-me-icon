# iOS with Swift Package Manager

The `PixelIcon` package uses Swift tools 5.9 and supports iOS 15+, macOS 13+, watchOS 9+ and tvOS 16+. SwiftUI and UIKit use the same embedded glyph data. Widgets can render both styles offline.

## Add the package

In Xcode, choose **File → Add Package Dependencies → Add Local** and select the Pixel Icon checkout containing `Package.swift`. Add the `PixelIcon` library to your app target and to each widget extension that imports it.

For a sibling checkout in a Swift package, add `.package(path: "../pixel-icon")` to the package dependencies and `.product(name: "PixelIcon", package: "pixel-icon")` to the consuming target's dependencies.

## SwiftUI

```swift
import SwiftUI
import PixelIcon

struct HomeActions: View {
    let goHome: () -> Void

    var body: some View {
        HStack {
            Button(action: goHome) {
                PixelIcon(.home, size: 16)
                    .foregroundStyle(.primary)
            }
            .accessibilityLabel("Home")

            PixelIcon(.home, size: 32, style: .smooth)
                .foregroundStyle(.blue)
        }
    }
}
```

`PixelIcon` defaults to `.pixel` and snaps grid units to physical pixels. Set `size` in points, or omit it and constrain the view with `.frame(width:height:)`. For example, a 20pt square on a 2× screen fits two physical pixels per grid unit. The resulting 16pt drawing stays centered in the 20pt frame. Set `pixelSnapped: false` to fill the frame like UIKit's `uiImage` when the requested size falls between grid multiples. Smooth uses antialiased, rounded paths. `PixelIcon` hides its drawing from accessibility, so label the enclosing control or provide adjacent text that conveys its meaning.

For a custom fill, use the shape inside a SwiftUI view.

```swift
PixelIconShape(.heart, style: .smooth)
    .fill(.red)
    .frame(width: 32, height: 32)
```

## UIKit

```swift
import UIKit
import PixelIcon

let imageView = UIImageView()
imageView.image = PixelIconGlyph.home.uiImage(size: 32, color: .label, style: .smooth)

let button = UIButton(type: .system)
let image = PixelIconGlyph.chevronDown.uiImage(size: 16, color: .black)
button.setImage(image.withRenderingMode(.alwaysTemplate), for: .normal)
button.tintColor = .systemBlue
button.accessibilityLabel = "Show more"
```

`uiImage` rasterizes at the requested point size. Use a template image when the tint should change with the control. Localize labels in your application.

## Find a glyph

[Catalog names](catalog.md) use kebab-case. Swift cases use lower camel case, so `chevron-down` maps to `.chevronDown` and `hours-24` maps to `.hours24`. Use `PixelIconGlyph(rawValue: "chevron-down")` for optional lookup and `PixelIconGlyph.allCases` to enumerate the catalog. The `displayLabel` property retains Chinese metadata for compatibility.
