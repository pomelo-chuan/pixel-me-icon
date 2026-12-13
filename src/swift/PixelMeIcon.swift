import SwiftUI

/// Visual style variant for ``PixelMeIcon`` and ``PixelMeIconShape``.
public enum PixelMeIconStyle: String, CaseIterable, Hashable, Sendable {
    /// Crisp 16×16 integer pixel art (non-antialiased, physical pixel snapped by default).
    case pixel
    /// Modern rounded vector style in the same 16×16 / 14×14 safe area (antialiased 1.5pt round stroke).
    case smooth
}

/// A resolution-independent 16×16 monochrome icon `Shape` supporting both `.pixel` and `.smooth` styles.
///
/// The icon is scaled uniformly to fit the largest centered square inside `rect`.
/// Use directly with `.fill(...)`, `.foregroundStyle(...)`, gradients, or via the higher-level ``PixelMeIcon`` view.
public struct PixelMeIconShape: Shape {
    public let glyph: PixelMeIconGlyph
    public let style: PixelMeIconStyle

    public init(_ glyph: PixelMeIconGlyph, style: PixelMeIconStyle = .pixel) {
        self.glyph = glyph
        self.style = style
    }

    public func path(in rect: CGRect) -> Path {
        let side = min(rect.width, rect.height)
        guard side > 0 else { return Path() }

        let unit = side / CGFloat(PixelMeIconGlyph.gridSize)
        let originX = rect.midX - side / 2
        let originY = rect.midY - side / 2

        switch style {
        case .pixel:
            return Self.buildPixelPath(
                encoded: glyph.encodedContours,
                originX: originX,
                originY: originY,
                unit: unit
            )
        case .smooth:
            return Self.buildCombinedSmoothPath(
                for: glyph,
                originX: originX,
                originY: originY,
                unit: unit
            )
        }
    }

    /// Build a raw `Path` in the native 16×16 coordinate space (unit = 1.0, origin = 0,0).
    public static func unitPath(for glyph: PixelMeIconGlyph, style: PixelMeIconStyle = .pixel) -> Path {
        switch style {
        case .pixel:
            return buildPixelPath(encoded: glyph.encodedContours, originX: 0, originY: 0, unit: 1)
        case .smooth:
            return buildCombinedSmoothPath(for: glyph, originX: 0, originY: 0, unit: 1)
        }
    }

    /// Build separate stroke and fill `Path`s for the smooth variant in the native 16×16 coordinate space.
    public static func smoothUnitPaths(for glyph: PixelMeIconGlyph) -> (stroke: Path, fill: Path, strokeWidth: CGFloat) {
        let stroke = buildSmoothPath(encoded: glyph.encodedSmoothStrokeOps, originX: 0, originY: 0, unit: 1)
        let fill = buildSmoothPath(encoded: glyph.encodedSmoothFillOps, originX: 0, originY: 0, unit: 1)
        return (stroke, fill, glyph.smoothStrokeWidth)
    }

    internal static func buildPixelPath(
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

    /// Decode compact smooth path commands (`Int16` at 1/100 unit fixed-point precision):
    /// `0 = move(x, y)`, `1 = line(x, y)`, `2 = quad(qx, qy, x, y)`,
    /// `3 = cubic(x1, y1, x2, y2, x, y)`, `4 = close()`.
    internal static func buildSmoothPath(
        encoded: [Int16],
        originX: CGFloat,
        originY: CGFloat,
        unit: CGFloat
    ) -> Path {
        var path = Path()
        guard !encoded.isEmpty else { return path }

        let scale = unit / 100.0
        var idx = 0
        let count = encoded.count

        @inline(__always)
        func pt(_ i: Int) -> CGPoint {
            CGPoint(
                x: originX + CGFloat(encoded[i]) * scale,
                y: originY + CGFloat(encoded[i + 1]) * scale
            )
        }

        while idx < count {
            let op = encoded[idx]
            idx += 1
            switch op {
            case 0: // move
                guard idx + 1 < count else { return path }
                path.move(to: pt(idx))
                idx += 2
            case 1: // line
                guard idx + 1 < count else { return path }
                path.addLine(to: pt(idx))
                idx += 2
            case 2: // quad
                guard idx + 3 < count else { return path }
                path.addQuadCurve(to: pt(idx + 2), control: pt(idx))
                idx += 4
            case 3: // cubic
                guard idx + 5 < count else { return path }
                path.addCurve(to: pt(idx + 4), control1: pt(idx), control2: pt(idx + 2))
                idx += 6
            case 4: // close
                path.closeSubpath()
            default:
                return path
            }
        }

        return path
    }

    internal static func buildCombinedSmoothPath(
        for glyph: PixelMeIconGlyph,
        originX: CGFloat,
        originY: CGFloat,
        unit: CGFloat
    ) -> Path {
        var combined = Path()
        let strokeRaw = buildSmoothPath(
            encoded: glyph.encodedSmoothStrokeOps,
            originX: originX,
            originY: originY,
            unit: unit
        )
        if !strokeRaw.isEmpty {
            let stroked = strokeRaw.strokedPath(
                StrokeStyle(
                    lineWidth: glyph.smoothStrokeWidth * unit,
                    lineCap: .round,
                    lineJoin: .round
                )
            )
            combined.addPath(stroked)
        }
        let fillRaw = buildSmoothPath(
            encoded: glyph.encodedSmoothFillOps,
            originX: originX,
            originY: originY,
            unit: unit
        )
        if !fillRaw.isEmpty {
            combined.addPath(fillRaw)
        }
        return combined
    }

    // Backwards-compatible internal alias
    internal static func buildPath(
        encoded: [UInt8],
        originX: CGFloat,
        originY: CGFloat,
        unit: CGFloat
    ) -> Path {
        buildPixelPath(encoded: encoded, originX: originX, originY: originY, unit: unit)
    }
}

/// A 16×16 monochrome icon view for SwiftUI supporting both crisp `.pixel` and rounded `.smooth` styles.
///
/// Automatically inherits `.foregroundStyle(...)`, `.tint(...)`, and Dynamic Light/Dark colors.
public struct PixelMeIcon: View {
    public let glyph: PixelMeIconGlyph
    public let size: CGFloat?
    public let style: PixelMeIconStyle
    public let pixelSnapped: Bool

    @Environment(\.displayScale) private var displayScale

    /// Creates an icon view that adapts to its container frame (or renders at an explicit `size`).
    /// - Parameters:
    ///   - glyph: The icon glyph to render.
    ///   - size: Optional explicit square point size (e.g. `16`, `24`, `32`). When `nil`, fills parent `.frame(...)`.
    ///   - style: Visual style variant: `.pixel` (default) or `.smooth`.
    ///   - pixelSnapped: Snaps unit scale to integer physical pixels in `.pixel` style (default `true`).
    public init(
        _ glyph: PixelMeIconGlyph,
        size: CGFloat? = nil,
        style: PixelMeIconStyle = .pixel,
        pixelSnapped: Bool = true
    ) {
        self.glyph = glyph
        self.size = size
        self.style = style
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

            let grid = CGFloat(PixelMeIconGlyph.gridSize)

            switch style {
            case .pixel:
                let scale = max(1, displayScale)
                let unit: CGFloat
                if pixelSnapped {
                    let physicalUnit = floor((available * scale) / grid)
                    unit = physicalUnit >= 1 ? (physicalUnit / scale) : (available / grid)
                } else {
                    unit = available / grid
                }

                let drawSide = unit * grid
                let rawX = (canvasSize.width - drawSide) / 2
                let rawY = (canvasSize.height - drawSide) / 2
                let originX = pixelSnapped ? (round(rawX * scale) / scale) : rawX
                let originY = pixelSnapped ? (round(rawY * scale) / scale) : rawY

                let path = PixelMeIconShape.buildPixelPath(
                    encoded: glyph.encodedContours,
                    originX: originX,
                    originY: originY,
                    unit: unit
                )
                context.fill(path, with: .foreground, style: FillStyle(eoFill: true, antialiased: false))

            case .smooth:
                let unit = available / grid
                let drawSide = unit * grid
                let originX = (canvasSize.width - drawSide) / 2
                let originY = (canvasSize.height - drawSide) / 2

                let strokePath = PixelMeIconShape.buildSmoothPath(
                    encoded: glyph.encodedSmoothStrokeOps,
                    originX: originX,
                    originY: originY,
                    unit: unit
                )
                if !strokePath.isEmpty {
                    context.stroke(
                        strokePath,
                        with: .foreground,
                        style: StrokeStyle(
                            lineWidth: glyph.smoothStrokeWidth * unit,
                            lineCap: .round,
                            lineJoin: .round
                        )
                    )
                }

                let fillPath = PixelMeIconShape.buildSmoothPath(
                    encoded: glyph.encodedSmoothFillOps,
                    originX: originX,
                    originY: originY,
                    unit: unit
                )
                if !fillPath.isEmpty {
                    context.fill(fillPath, with: .foreground, style: FillStyle(eoFill: false, antialiased: true))
                }
            }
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
