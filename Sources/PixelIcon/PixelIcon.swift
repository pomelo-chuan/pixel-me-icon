import SwiftUI

/// A resolution-independent, zero-seam 16×16 pixel icon `Shape`.
///
/// The icon's merged orthogonal contours are scaled uniformly to fit the largest
/// centered square inside `rect`. Use directly with `.fill(...)`, `.foregroundStyle(...)`,
/// gradients, or via the higher-level ``PixelIcon`` view.
public struct PixelIconShape: Shape {
    public let glyph: PixelIconGlyph

    public init(_ glyph: PixelIconGlyph) {
        self.glyph = glyph
    }

    public func path(in rect: CGRect) -> Path {
        let side = min(rect.width, rect.height)
        guard side > 0 else { return Path() }

        let unit = side / CGFloat(PixelIconGlyph.gridSize)
        let originX = rect.midX - side / 2
        let originY = rect.midY - side / 2

        return Self.buildPath(
            encoded: glyph.encodedContours,
            originX: originX,
            originY: originY,
            unit: unit
        )
    }

    /// Build a raw `Path` in the native 16×16 coordinate space (unit = 1.0, origin = 0,0).
    public static func unitPath(for glyph: PixelIconGlyph) -> Path {
        buildPath(encoded: glyph.encodedContours, originX: 0, originY: 0, unit: 1)
    }

    internal static func buildPath(
        encoded: [UInt8],
        originX: CGFloat,
        originY: CGFloat,
        unit: CGFloat
    ) -> Path {
        var path = Path()
        guard !encoded.isEmpty else { return path }

        let loopCount = Int(encoded[0])
        var idx = 1

        for _ in 0..<loopCount {
            guard idx < encoded.count else { break }
            let vertexCount = Int(encoded[idx])
            idx += 1
            guard vertexCount > 0, idx + vertexCount * 2 <= encoded.count else { break }

            let startX = originX + CGFloat(encoded[idx]) * unit
            let startY = originY + CGFloat(encoded[idx + 1]) * unit
            path.move(to: CGPoint(x: startX, y: startY))
            idx += 2

            for _ in 1..<vertexCount {
                let px = originX + CGFloat(encoded[idx]) * unit
                let py = originY + CGFloat(encoded[idx + 1]) * unit
                path.addLine(to: CGPoint(x: px, y: py))
                idx += 2
            }
            path.closeSubpath()
        }

        return path
    }
}

/// A crisp 16×16 monochrome pixel icon view for SwiftUI.
///
/// Automatically inherits `.foregroundStyle(...)`, `.tint(...)`, and Dynamic Light/Dark colors.
/// By default, snaps the rendered icon to integer physical pixels on Retina displays
/// to eliminate half-pixel anti-aliasing blur.
public struct PixelIcon: View {
    public let glyph: PixelIconGlyph
    public let size: CGFloat?
    public let pixelSnapped: Bool

    @Environment(\.displayScale) private var displayScale

    /// Creates a pixel icon that adapts to its container frame (or renders at an explicit `size`).
    /// - Parameters:
    ///   - glyph: The icon glyph to render.
    ///   - size: Optional explicit square point size (e.g. `16`, `32`). When `nil`, fills parent `.frame(...)`.
    ///   - pixelSnapped: Snaps unit scale to integer physical pixels when possible (default `true`).
    public init(_ glyph: PixelIconGlyph, size: CGFloat? = nil, pixelSnapped: Bool = true) {
        self.glyph = glyph
        self.size = size
        self.pixelSnapped = pixelSnapped
    }

    public var body: some View {
        iconContent
            .modifier(OptionalSquareFrame(size: size))
            .accessibilityHidden(true)
    }

    private var iconContent: some View {
        Canvas(opaque: false, colorMode: .nonLinear, rendersAsynchronously: false) { context, canvasSize in
            let available = min(canvasSize.width, canvasSize.height)
            guard available > 0 else { return }

            let grid = CGFloat(PixelIconGlyph.gridSize)
            let scale = max(1, displayScale)
            let unit: CGFloat
            if pixelSnapped {
                let physicalUnit = floor((available * scale) / grid)
                unit = physicalUnit >= 1 ? (physicalUnit / scale) : (available / grid)
            } else {
                unit = available / grid
            }

            let drawSide = unit * grid
            // Align origin to physical pixel boundary as well
            let rawX = (canvasSize.width - drawSide) / 2
            let rawY = (canvasSize.height - drawSide) / 2
            let originX = pixelSnapped ? (round(rawX * scale) / scale) : rawX
            let originY = pixelSnapped ? (round(rawY * scale) / scale) : rawY

            let path = PixelIconShape.buildPath(
                encoded: glyph.encodedContours,
                originX: originX,
                originY: originY,
                unit: unit
            )
            context.fill(path, with: .foreground, style: FillStyle(eoFill: true, antialiased: false))
        }
        .aspectRatio(1, contentMode: .fit)
    }
}

private struct OptionalSquareFrame: ViewModifier {
    let size: CGFloat?

    @ViewBuilder
    func body(content: Content) -> some View {
        if let size {
            content.frame(width: size, height: size)
        } else {
            content
        }
    }
}
