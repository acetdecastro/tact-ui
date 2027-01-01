// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "TactUI",
    platforms: [.iOS(.v16), .macOS(.v13), .tvOS(.v16), .watchOS(.v9)],
    products: [
        .library(name: "TactTokens", targets: ["TactTokens"]),
        .library(name: "TactUI", targets: ["TactUI"]),
    ],
    targets: [
        .target(name: "TactTokens"),
        .target(name: "TactUI", dependencies: ["TactTokens"]),
        .testTarget(name: "TactUITests", dependencies: ["TactUI", "TactTokens"]),
    ]
)
