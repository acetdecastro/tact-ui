#if canImport(SwiftUI)
import SwiftUI
import TactTokens

/// A primary action that keeps the platform's button semantics.
public struct TactButtonStyle: ButtonStyle {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isEnabled) private var enabled
    @ScaledMetric(relativeTo: .body) private var inset = TactTokens.space4

    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.body.weight(.medium))
            .multilineTextAlignment(.center)
            .padding(.horizontal, inset)
            .padding(.vertical, inset / 2)
            .frame(minHeight: TactTokens.densityComfortableControlHeight)
            .foregroundStyle(TactTokens.colorActionPrimaryForeground.color(for: scheme))
            .background(TactTokens.colorActionPrimaryBackground.color(for: scheme), in: Capsule())
            .contentShape(Capsule())
            .opacity(enabled ? (configuration.isPressed ? 0.89 : 1) : 0.5)
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.975 : 1)
            .animation(reduceMotion ? nil : TactTokens.animationPress, value: configuration.isPressed)
    }
}

/// An outlined group for one subject. Place interactive controls inside the card.
public struct TactCard<Content: View>: View {
    @Environment(\.colorScheme) private var scheme
    @ScaledMetric(relativeTo: .body) private var inset = TactTokens.space4
    private let content: Content

    public init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: TactTokens.radiusLg, style: .continuous)
        VStack(alignment: .leading, spacing: TactTokens.space3) { content }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(inset)
            .foregroundStyle(TactTokens.colorTextPrimary.color(for: scheme))
            .background(TactTokens.colorSurface.color(for: scheme), in: shape)
            .overlay {
                shape.strokeBorder(TactTokens.colorBorderSubtle.color(for: scheme),
                                   lineWidth: TactTokens.borderWidth)
                    .allowsHitTesting(false)
            }
    }
}
#endif
