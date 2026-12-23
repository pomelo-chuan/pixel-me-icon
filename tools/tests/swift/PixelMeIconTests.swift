import XCTest
import SwiftUI
@testable import PixelMeIcon

final class PixelMeIconTests: XCTestCase {
    func testAllGlyphsCountAndRawValues() {
        XCTAssertEqual(PixelMeIconGlyph.allCases.count, 643)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "christmas-tree"), .christmasTree)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "santa-claus"), .santaClaus)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "candy-cane"), .candyCane)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "jingle-bells"), .jingleBells)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "snow-globe"), .snowGlobe)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "christmas-lights"), .christmasLights)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "cloud-moon-rain-heavy"), .cloudMoonRainHeavy)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "moon-waxing-gibbous"), .moonWaxingGibbous)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "codex"), .codex)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "skydive"), .skydive)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "github-copilot"), .githubCopilot)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "cloud-moon-rain"), .cloudMoonRain)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "uv-index"), .uvIndex)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "x"), .x)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "twitter"), .twitter)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "sticky-note"), .stickyNote)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "list-ordered"), .listOrdered)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "list-todo"), .listTodo)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "git-pull-request"), .gitPullRequest)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "sidebar-on"), .sidebarOn)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "sidebar-off"), .sidebarOff)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "audio-lines"), .audioLines)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "slash-command"), .slashCommand)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "close-circle"), .closeCircle)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "repeat-all"), .repeatAll)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "radio-checked"), .radioChecked)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "trending-up"), .trendingUp)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "backspace"), .backspace)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "caret-up"), .caretUp)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "caret-down"), .caretDown)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "swap"), .swap)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "chart-line"), .chartLine)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "coins"), .coins)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "percent"), .percent)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "refresh"), .refresh)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "search"), .search)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "email"), .email)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "mountain"), .mountain)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "barometer"), .barometer)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "ruler"), .ruler)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "altitude"), .altitude)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "arrow-up-right"), .arrowUpRight)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "chevron-down"), .chevronDown)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "hours-24"), .hours24)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "date-format"), .dateFormat)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "app-grid"), .appGrid)
        XCTAssertEqual(PixelMeIconGlyph(rawValue: "settings"), .settings)
    }

    func testEveryGlyphProducesValidNonEmptyPathWithinSafeArea() {
        let safeRect = CGRect(x: 1, y: 1, width: 14, height: 14)

        for glyph in PixelMeIconGlyph.allCases {
            let path = PixelMeIconShape.unitPath(for: glyph, style: .pixel)
            XCTAssertFalse(path.isEmpty, "Pixel glyph \(glyph.rawValue) produced empty path")

            let bounds = path.boundingRect
            XCTAssertGreaterThanOrEqual(bounds.minX, safeRect.minX, "\(glyph.rawValue) violates left safe margin")
            XCTAssertGreaterThanOrEqual(bounds.minY, safeRect.minY, "\(glyph.rawValue) violates top safe margin")
            XCTAssertLessThanOrEqual(bounds.maxX, safeRect.maxX, "\(glyph.rawValue) violates right safe margin")
            XCTAssertLessThanOrEqual(bounds.maxY, safeRect.maxY, "\(glyph.rawValue) violates bottom safe margin")
        }
    }

    func testEveryGlyphProducesValidNonEmptySmoothPathWithinSafeArea() {
        for glyph in PixelMeIconGlyph.allCases {
            let parts = PixelMeIconShape.smoothUnitPaths(for: glyph)
            XCTAssertFalse(
                parts.stroke.isEmpty && parts.fill.isEmpty,
                "Smooth glyph \(glyph.rawValue) produced empty stroke and fill paths"
            )

            let combined = PixelMeIconShape.unitPath(for: glyph, style: .smooth)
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
        let path = PixelMeIconShape(.sun).path(in: rect)
        let bounds = path.boundingRect

        // Effective square is 32x32 centered horizontally at x = 16..48, unit = 2
        // Sun is 14x14 centered (margin 1 -> 2pt inset), so expected bounds = (18, 2, 28, 28)
        XCTAssertEqual(bounds.minX, 18, accuracy: 0.001)
        XCTAssertEqual(bounds.minY, 2, accuracy: 0.001)
        XCTAssertEqual(bounds.width, 28, accuracy: 0.001)
        XCTAssertEqual(bounds.height, 28, accuracy: 0.001)

        // Smooth shape also centers cleanly in the same 32x32 centered square (16..48)
        let smoothBounds = PixelMeIconShape(.clock, style: .smooth).path(in: rect).boundingRect
        XCTAssertEqual(smoothBounds.midX, 32, accuracy: 0.1)
        XCTAssertEqual(smoothBounds.midY, 16, accuracy: 0.1)
        XCTAssertEqual(smoothBounds.width, 28, accuracy: 0.25)
        XCTAssertEqual(smoothBounds.height, 28, accuracy: 0.25)
    }

    func testEncodedContoursIntegrity() {
        for glyph in PixelMeIconGlyph.allCases {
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

        for glyph in PixelMeIconGlyph.allCases {
            XCTAssertFalse(
                glyph.encodedSmoothStrokeOps.isEmpty && glyph.encodedSmoothFillOps.isEmpty,
                "\(glyph.rawValue): missing smooth ops"
            )
            verifyOps(glyph.encodedSmoothStrokeOps, name: glyph.rawValue)
            verifyOps(glyph.encodedSmoothFillOps, name: glyph.rawValue)
        }
    }
}
