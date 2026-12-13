// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "PixelMeIcon",
    platforms: [
        .iOS(.v15),
        .macOS(.v13),
        .watchOS(.v9),
        .tvOS(.v16),
    ],
    products: [
        .library(
            name: "PixelMeIcon",
            targets: ["PixelMeIcon"]
        ),
    ],
    targets: [
        .target(
            name: "PixelMeIcon",
            path: "src/swift"
        ),
        .testTarget(
            name: "PixelMeIconTests",
            dependencies: ["PixelMeIcon"],
            path: "tools/tests/swift"
        ),
    ]
)
