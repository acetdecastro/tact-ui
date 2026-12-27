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
        .target(
            name: "TactTokens",
            path: "packages/tokens/generated",
            exclude: ["index.d.ts", "index.js", "manifest.json", "theme.css", "tokens.css"],
            sources: ["TactTokens.swift"]
        ),
        .target(name: "TactUI", dependencies: ["TactTokens"], path: "packages/swift/Sources"),
        .target(
            name: "TactExamples",
            dependencies: ["TactUI", "TactTokens"],
            path: "apps/swift-examples"
        ),
        .testTarget(
            name: "TactUITests",
            dependencies: ["TactUI", "TactTokens"],
            path: "packages/swift/Tests"
        ),
    ]
)
