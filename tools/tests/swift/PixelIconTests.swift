import XCTest
import SwiftUI
@testable import PixelIcon

final class PixelIconTests: XCTestCase {
    func testAllGlyphsCountAndRawValues() {
        XCTAssertEqual(PixelIconGlyph.allCases.count, 166)
        XCTAssertEqual(PixelIconGlyph(rawValue: "close-circle"), .closeCircle)
        XCTAssertEqual(PixelIconGlyph(rawValue: "repeat-all"), .repeatAll)
        XCTAssertEqual(PixelIconGlyph(rawValue: "radio-checked"), .radioChecked)
        XCTAssertEqual(PixelIconGlyph(rawValue: "trending-up"), .trendingUp)
        XCTAssertEqual(PixelIconGlyph(rawValue: "backspace"), .backspace)
        XCTAssertEqual(PixelIconGlyph(rawValue: "caret-up"), .caretUp)
        XCTAssertEqual(PixelIconGlyph(rawValue: "caret-down"), .caretDown)
        XCTAssertEqual(PixelIconGlyph(rawValue: "swap"), .swap)
        XCTAssertEqual(PixelIconGlyph(rawValue: "chart-line"), .chartLine)
        XCTAssertEqual(PixelIconGlyph(rawValue: "coins"), .coins)
        XCTAssertEqual(PixelIconGlyph(rawValue: "percent"), .percent)
        XCTAssertEqual(PixelIconGlyph(rawValue: "refresh"), .refresh)
        XCTAssertEqual(PixelIconGlyph(rawValue: "search"), .search)
        XCTAssertEqual(PixelIconGlyph(rawValue: "email"), .email)
        XCTAssertEqual(PixelIconGlyph(rawValue: "mountain"), .mountain)
        XCTAssertEqual(PixelIconGlyph(rawValue: "barometer"), .barometer)
        XCTAssertEqual(PixelIconGlyph(rawValue: "ruler"), .ruler)
        XCTAssertEqual(PixelIconGlyph(rawValue: "altitude"), .altitude)
        XCTAssertEqual(PixelIconGlyph(rawValue: "arrow-up-right"), .arrowUpRight)
        XCTAssertEqual(PixelIconGlyph(rawValue: "chevron-down"), .chevronDown)
        XCTAssertEqual(PixelIconGlyph(rawValue: "hours-24"), .hours24)
        XCTAssertEqual(PixelIconGlyph(rawValue: "date-format"), .dateFormat)
        XCTAssertEqual(PixelIconGlyph(rawValue: "app-grid"), .appGrid)
        XCTAssertEqual(PixelIconGlyph(rawValue: "settings"), .settings)
    }

    func testEveryGlyphProducesValidNonEmptyPathWithinSafeArea() {
        let safeRect = CGRect(x: 1, y: 1, width: 14, height: 14)

        for glyph in PixelIconGlyph.allCases {
            let path = PixelIconShape.unitPath(for: glyph, style: .pixel)
            XCTAssertFalse(path.isEmpty, "Pixel glyph \(glyph.rawValue) produced empty path")

            let bounds = path.boundingRect
            XCTAssertGreaterThanOrEqual(bounds.minX, safeRect.minX, "\(glyph.rawValue) violates left safe margin")
            XCTAssertGreaterThanOrEqual(bounds.minY, safeRect.minY, "\(glyph.rawValue) violates top safe margin")
            XCTAssertLessThanOrEqual(bounds.maxX, safeRect.maxX, "\(glyph.rawValue) violates right safe margin")
            XCTAssertLessThanOrEqual(bounds.maxY, safeRect.maxY, "\(glyph.rawValue) violates bottom safe margin")
        }
    }

    func testEveryGlyphProducesValidNonEmptySmoothPathWithinSafeArea() {
        for glyph in PixelIconGlyph.allCases {
            let parts = PixelIconShape.smoothUnitPaths(for: glyph)
            XCTAssertFalse(
                parts.stroke.isEmpty && parts.fill.isEmpty,
                "Smooth glyph \(glyph.rawValue) produced empty stroke and fill paths"
            )

            let combined = PixelIconShape.unitPath(for: glyph, style: .smooth)
            XCTAssertFalse(combined.isEmpty, "Smooth combined path for \(glyph.rawValue) is empty")

            // Measure the stroked outline, allowing one fixed-point unit for
            // the Swift encoding and Core Graphics stroke expansion.
            let bounds = combined.cgPath.boundingBoxOfPath
            XCTAssertGreaterThanOrEqual(bounds.minX, 0.99, "Smooth \(glyph.rawValue) violates left safe margin: \(bounds.minX)")
            XCTAssertGreaterThanOrEqual(bounds.minY, 0.99, "Smooth \(glyph.rawValue) violates top safe margin: \(bounds.minY)")
            XCTAssertLessThanOrEqual(bounds.maxX, 15.01, "Smooth \(glyph.rawValue) violates right safe margin: \(bounds.maxX)")
            XCTAssertLessThanOrEqual(bounds.maxY, 15.01, "Smooth \(glyph.rawValue) violates bottom safe margin: \(bounds.maxY)")
        }
    }

    func testShapeScalesAndCentersInRectangularContainer() {
        let rect = CGRect(x: 0, y: 0, width: 64, height: 32)
        let path = PixelIconShape(.sun).path(in: rect)
        let bounds = path.boundingRect

        // Effective square is 32x32 centered horizontally at x = 16..48, unit = 2
        // Sun is 14x14 centered (margin 1 -> 2pt inset), so expected bounds = (18, 2, 28, 28)
        XCTAssertEqual(bounds.minX, 18, accuracy: 0.001)
        XCTAssertEqual(bounds.minY, 2, accuracy: 0.001)
        XCTAssertEqual(bounds.width, 28, accuracy: 0.001)
        XCTAssertEqual(bounds.height, 28, accuracy: 0.001)

        // Smooth shape also centers cleanly in the same 32x32 centered square (16..48)
        let smoothBounds = PixelIconShape(.clock, style: .smooth).path(in: rect).boundingRect
        XCTAssertEqual(smoothBounds.midX, 32, accuracy: 0.1)
        XCTAssertEqual(smoothBounds.midY, 16, accuracy: 0.1)
        XCTAssertEqual(smoothBounds.width, 28, accuracy: 0.25)
        XCTAssertEqual(smoothBounds.height, 28, accuracy: 0.25)
    }

    func testEncodedContoursIntegrity() {
        for glyph in PixelIconGlyph.allCases {
            let bytes = glyph.encodedContours
            XCTAssertGreaterThan(bytes.count, 1, "\(glyph.rawValue) empty contour bytes")
            let loops = Int(bytes[0])
            XCTAssertGreaterThanOrEqual(loops, 1)

            var idx = 1
            for _ in 0..<loops {
                let vCount = Int(bytes[idx])
                XCTAssertGreaterThanOrEqual(vCount, 4)
                idx += 1 + vCount * 2
            }
            XCTAssertEqual(idx, bytes.count, "\(glyph.rawValue) contour byte length mismatch")
        }
    }

    func testEncodedSmoothOpsIntegrity() {
        func verifyOps(_ ops: [Int16], name: String) {
            var idx = 0
            while idx < ops.count {
                let op = ops[idx]
                idx += 1
                switch op {
                case 0, 1: idx += 2
                case 2: idx += 4
                case 3: idx += 6
                case 4: break
                default:
                    XCTFail("\(name): unknown smooth op code \(op)")
                    return
                }
            }
            XCTAssertEqual(idx, ops.count, "\(name): smooth op stream truncated")
        }

        for glyph in PixelIconGlyph.allCases {
            XCTAssertFalse(
                glyph.encodedSmoothStrokeOps.isEmpty && glyph.encodedSmoothFillOps.isEmpty,
                "\(glyph.rawValue): missing smooth ops"
            )
            verifyOps(glyph.encodedSmoothStrokeOps, name: glyph.rawValue)
            verifyOps(glyph.encodedSmoothFillOps, name: glyph.rawValue)
        }
    }
}
