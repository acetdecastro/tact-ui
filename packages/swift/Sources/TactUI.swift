#if canImport(SwiftUI)
import SwiftUI
import TactTokens

private struct TactCornersKey: EnvironmentKey {
    static let defaultValue = TactTokens.Corners.round
}

public extension EnvironmentValues {
    var tactCorners: TactTokens.Corners {
        get { self[TactCornersKey.self] }
        set { self[TactCornersKey.self] = newValue }
    }
}

public extension View {
    /// Set the corner preset for this view and its descendants.
    func tactCorners(_ preset: TactTokens.Corners) -> some View {
        environment(\.tactCorners, preset)
    }
}

/// A primary action that keeps the platform's button semantics.
public struct TactButtonStyle: ButtonStyle {
    @Environment(\.tactCorners) private var corners
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isEnabled) private var enabled
    @ScaledMetric(relativeTo: .body) private var inset = TactTokens.space4

    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        let shape = RoundedRectangle(cornerRadius: corners.control, style: .continuous)
        let fill = TactTokens.colorActionPrimaryBackground.color(for: scheme)
        let dark = scheme == .dark
        let pressed = configuration.isPressed && enabled
        let raised = enabled && !pressed
        let sheen = LinearGradient(
            colors: [.white.opacity(dark ? 0.02 : 0.07), .clear, .black.opacity(dark ? 0.06 : 0)],
            startPoint: .top, endPoint: .bottom
        )
        return configuration.label
            .font(.body.weight(.medium))
            .multilineTextAlignment(.center)
            .padding(.horizontal, inset)
            .padding(.vertical, inset / 2)
            .frame(minHeight: TactTokens.densityComfortableControlHeight)
            .foregroundStyle(TactTokens.colorActionPrimaryForeground.color(for: scheme))
            .background {
                shape.fill(fill)
                    .overlay { shape.fill(sheen).opacity(raised ? 1 : 0) }
                    .overlay {
                        shape.inset(by: TactTokens.borderWidth)
                            .strokeBorder(dark ? Color.black.opacity(0.14) : Color.white.opacity(0.18),
                                          lineWidth: TactTokens.borderWidth)
                            .mask(LinearGradient(colors: dark ? [.clear, .black] : [.black, .clear],
                                                 startPoint: .top, endPoint: .bottom))
                            .opacity(raised ? 1 : 0)
                    }
                    .overlay {
                        shape.strokeBorder(Color.black.opacity(dark ? 0.12 : 0.22),
                                           lineWidth: TactTokens.borderWidth)
                    }
                    .compositingGroup()
                    .shadow(color: .black.opacity(raised ? (dark ? 0.32 : 0.13) : 0), radius: 1, y: 1)
            }
            .contentShape(shape)
            .opacity(enabled ? 1 : 0.5)
            .scaleEffect(pressed && !reduceMotion ? 0.975 : 1)
            .animation(reduceMotion ? nil : TactTokens.animationPress, value: pressed)
    }
}

/// An outlined group for one subject. Place interactive controls inside the card.
public struct TactCard<Content: View>: View {
    @Environment(\.tactCorners) private var corners
    @Environment(\.colorScheme) private var scheme
    @ScaledMetric(relativeTo: .body) private var inset = TactTokens.space4
    private let content: Content

    public init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: corners.surface, style: .continuous)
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
