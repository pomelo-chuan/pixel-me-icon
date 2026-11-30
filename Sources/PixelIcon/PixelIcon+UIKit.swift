#if canImport(UIKit)
import UIKit
import SwiftUI

public extension PixelIconGlyph {
    /// Renders this pixel icon into a crisp, non-antialiased `UIImage`.
    /// - Parameters:
    ///   - size: Output logical point size (recommended integer multiples of 16, e.g. 16, 32, 48).
    ///   - color: Fill color. Pass `.black` with `renderingMode(.alwaysTemplate)` for template images.
    ///   - scale: Screen scale factor (defaults to `0` for current device scale).
    func uiImage(size: CGFloat = 16, color: UIColor = .label, scale: CGFloat = 0) -> UIImage {
        let format = UIGraphicsImageRendererFormat()
        format.scale = scale
        format.opaque = false

        let renderer = UIGraphicsImageRenderer(size: CGSize(width: size, height: size), format: format)
        return renderer.image { ctx in
            let cg = ctx.cgContext
            cg.setShouldAntialias(false)
            cg.setAllowsAntialiasing(false)
            cg.setFillColor(color.cgColor)

            let unit = size / CGFloat(PixelIconGlyph.gridSize)
            let swiftPath = PixelIconShape.buildPath(
                encoded: encodedContours,
                originX: 0,
                originY: 0,
                unit: unit
            )
            cg.addPath(swiftPath.cgPath)
            cg.fillPath(using: .evenOdd)
        }
    }
}
#endif
