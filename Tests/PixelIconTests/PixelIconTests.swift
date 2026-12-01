import XCTest
import SwiftUI
@testable import PixelIcon

final class PixelIconTests: XCTestCase {
    func testAllGlyphsCountAndRawValues() {
        XCTAssertEqual(PixelIconGlyph.allCases.count, 35)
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
            let path = PixelIconShape.unitPath(for: glyph)
            XCTAssertFalse(path.isEmpty, "Glyph \(glyph.rawValue) produced empty path")

            let bounds = path.boundingRect
            XCTAssertGreaterThanOrEqual(bounds.minX, safeRect.minX, "\(glyph.rawValue) violates left safe margin")
            XCTAssertGreaterThanOrEqual(bounds.minY, safeRect.minY, "\(glyph.rawValue) violates top safe margin")
            XCTAssertLessThanOrEqual(bounds.maxX, safeRect.maxX, "\(glyph.rawValue) violates right safe margin")
            XCTAssertLessThanOrEqual(bounds.maxY, safeRect.maxY, "\(glyph.rawValue) violates bottom safe margin")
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
}
