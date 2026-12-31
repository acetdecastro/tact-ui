#if canImport(SwiftUI)
import SwiftUI
import TactTokens
@testable import TactUI
import Testing

@MainActor
@Test func avatarUsesWholeCharacters() {
    #expect(TactAvatar.initials(for: "  Maria   Cruz Santos  ") == "MC")
    #expect(TactAvatar.initials(for: "Émile") == "É")
    #expect(TactAvatar.initials(for: "李 林") == "李林")
    #expect(TactAvatar.initials(for: "  \n") == "?")
}

@Test func repeatedConfirmationsHaveIndependentLifetimes() {
    let first = TactToast("Saved", tone: .success)
    let next = TactToast("Saved", tone: .success)
    #expect(first.id != next.id)
    #expect(first.message == next.message)
    #expect(first.tone == next.tone)
}

private func luminance(_ rgb: UInt32) -> Double {
    func channel(_ shift: Int) -> Double {
        let c = Double(rgb >> shift & 0xff) / 255
        return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0)
}

private func assertContrast(_ colors: (ink: TactTokens.Appearance<UInt32>, fill: TactTokens.Appearance<UInt32>)) {
    for scheme in [ColorScheme.light, .dark] {
        let text = luminance(colors.ink.value(for: scheme))
        let background = luminance(colors.fill.value(for: scheme))
        let ratio = (max(text, background) + 0.05) / (min(text, background) + 0.05)
        #expect(ratio >= 4.5)
    }
}

@Test(arguments: TactTone.allCases)
func statusAndNoticeContrast(tone: TactTone) {
    assertContrast(tone.colors)
}

@Test(arguments: TactTokens.ProductTheme.allCases)
func actionContrast(theme: TactTokens.ProductTheme) {
    for action in [TactButtonStyle.Variant.primary, .secondary, .destructive, .ghost] {
        assertContrast(action.colors(for: theme))
    }
}

#if os(iOS) || os(macOS)
@MainActor
@Test func actionTargetsAndLoadingFootprint() throws {
    let icon = try #require(ImageRenderer(content: TactIconButton("Add", icon: .plus) {}).cgImage)
    #expect(icon.width >= 44)
    #expect(icon.height >= 44)
    func size(loading: Bool) throws -> CGSize {
        let content = TactButton("Save profile", icon: .check, loading: loading) {}
        let image = try #require(ImageRenderer(content: content).cgImage)
        return CGSize(width: image.width, height: image.height)
    }
    let normal = try size(loading: false)
    let busy = try size(loading: true)
    #expect(normal == busy)
}

@MainActor
@Test func rowReflowsOnNarrowScreens() throws {
    func height(width: Int, size: DynamicTypeSize = .large) throws -> Int {
        let content = TactListRow("Maya Cruz", detail: "Editor") {
            TactStatus("Active", tone: .success)
        }
        .frame(width: CGFloat(width))
        .environment(\.dynamicTypeSize, size)
        let image = try #require(ImageRenderer(content: content).cgImage)
        #expect(image.width == width)
        return image.height
    }
    let standard = try height(width: 280)
    let narrow = try height(width: 100)
    #expect(standard < narrow)
    #if os(iOS)
    let accessible = try height(width: 280, size: .accessibility5)
    #expect(standard < accessible)
    #endif
}
#endif
#endif
