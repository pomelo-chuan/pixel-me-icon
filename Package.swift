// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "PixelIcon",
    platforms: [
        .iOS(.v16),
        .macOS(.v13),
        .watchOS(.v9),
        .tvOS(.v16),
    ],
    products: [
        .library(
            name: "PixelIcon",
            targets: ["PixelIcon"]
        ),
    ],
    targets: [
        .target(
            name: "PixelIcon",
            path: "Sources/PixelIcon"
        ),
        .testTarget(
            name: "PixelIconTests",
            dependencies: ["PixelIcon"],
            path: "Tests/PixelIconTests"
        ),
    ]
)
