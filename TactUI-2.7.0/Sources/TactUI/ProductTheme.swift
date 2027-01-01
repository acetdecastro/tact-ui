#if canImport(SwiftUI)
import SwiftUI
import TactTokens

private struct ProductThemeKey: EnvironmentKey {
    static let defaultValue = TactTokens.ProductTheme.standard
}

public extension EnvironmentValues {
    var tactProductTheme: TactTokens.ProductTheme {
        get { self[ProductThemeKey.self] }
        set { self[ProductThemeKey.self] = newValue }
    }
}

private struct ProductThemeModifier: ViewModifier {
    @Environment(\.colorScheme) private var scheme
    let product: TactTokens.ProductTheme

    func body(content: Content) -> some View {
        let themed = content
            .environment(\.tactProductTheme, product)
            .tactCorners(product.corners)
            .tint(product.primaryBackground.color(for: scheme))
        if #available(iOS 16.1, macOS 13, tvOS 16.1, watchOS 9.1, *) {
            themed.fontDesign(product.fontDesign)
        } else {
            themed.font(.system(.body, design: product.fontDesign))
        }
    }
}

public extension View {
    /// Apply a versioned product preset without overriding system appearance or Dynamic Type.
    func tactProductTheme(_ product: TactTokens.ProductTheme) -> some View {
        modifier(ProductThemeModifier(product: product))
    }
}
#endif
