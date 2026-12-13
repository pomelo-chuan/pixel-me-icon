#if canImport(UIKit)
import UIKit
import SwiftUI

public extension PixelMeIconGlyph {
    /// Renders this icon into a `UIImage` in either crisp `.pixel` or antialiased `.smooth` style.
    /// - Parameters:
    ///   - size: Output logical point size (e.g. 16, 24, 32, 48).
    ///   - color: Tint / ink color. Pass `.black` with `renderingMode(.alwaysTemplate)` for template images.
    ///   - scale: Screen scale factor (defaults to `0` for current device scale).
    ///   - style: Visual style variant: `.pixel` (default, non-antialiased) or `.smooth` (antialiased rounded vector).
    func uiImage(
        size: CGFloat = 16,
        color: UIColor = .label,
        scale: CGFloat = 0,
        style: PixelMeIconStyle = .pixel
    ) -> UIImage {
        let format = UIGraphicsImageRendererFormat()
        format.scale = scale
        format.opaque = false

        let renderer = UIGraphicsImageRenderer(size: CGSize(width: size, height: size), format: format)
        return renderer.image { ctx in
            let cg = ctx.cgContext
            let unit = size / CGFloat(PixelMeIconGlyph.gridSize)

            switch style {
            case .pixel:
                cg.setShouldAntialias(false)
                cg.setAllowsAntialiasing(false)
                cg.setFillColor(color.cgColor)

                let swiftPath = PixelMeIconShape.buildPixelPath(
                    encoded: encodedContours,
                    originX: 0,
                    originY: 0,
                    unit: unit
                )
                cg.addPath(swiftPath.cgPath)
                cg.fillPath(using: .evenOdd)

            case .smooth:
                cg.setShouldAntialias(true)
                cg.setAllowsAntialiasing(true)
                cg.setStrokeColor(color.cgColor)
                cg.setFillColor(color.cgColor)
                cg.setLineCap(.round)
                cg.setLineJoin(.round)
                cg.setLineWidth(smoothStrokeWidth * unit)

                let strokePath = PixelMeIconShape.buildSmoothPath(
                    encoded: encodedSmoothStrokeOps,
                    originX: 0,
                    originY: 0,
                    unit: unit
                )
                if !strokePath.isEmpty {
                    cg.addPath(strokePath.cgPath)
                    cg.strokePath()
                }

                let fillPath = PixelMeIconShape.buildSmoothPath(
                    encoded: encodedSmoothFillOps,
                    originX: 0,
                    originY: 0,
                    unit: unit
                )
                if !fillPath.isEmpty {
                    cg.addPath(fillPath.cgPath)
                    cg.fillPath()
                }
            }
        }
    }
}
#endif
