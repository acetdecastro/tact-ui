#if canImport(SwiftUI)
import SwiftUI
import TactTokens

/// Apply to a native Button when composing a custom label. A destructive role
/// always takes precedence over the visual variant.
public struct TactButtonStyle: ButtonStyle {
    public enum Variant: Sendable {
        case primary, secondary, destructive, ghost
    }

    @Environment(\.tactCorners) private var corners
    @Environment(\.tactProductTheme) private var product
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isEnabled) private var enabled
    @ScaledMetric(relativeTo: .body) private var inset = TactTokens.space4
    private let variant: Variant
    private let loading: Bool

    public init() { self.init(.primary) }

    public init(_ variant: Variant) {
        self.init(variant, loading: false)
    }

    fileprivate init(_ variant: Variant, loading: Bool) {
        self.variant = variant
        self.loading = loading
    }

    public func makeBody(configuration: Configuration) -> some View {
        let style: Variant = configuration.role == .destructive ? .destructive : variant
        let shape = RoundedRectangle(cornerRadius: corners.control, style: .continuous)
        let colors = style.colors(for: product)
        let dark = scheme == .dark
        let pressed = configuration.isPressed && enabled
        let raised = enabled && !pressed && (style == .primary || style == .destructive)
        let sheen = LinearGradient(
            colors: [.white.opacity(dark ? 0.02 : 0.07), .clear, .black.opacity(dark ? 0.06 : 0)],
            startPoint: .top, endPoint: .bottom
        )
        return configuration.label
            .font(.system(.body, design: product.fontDesign, weight: .medium))
            .multilineTextAlignment(.center)
            .padding(.horizontal, min(inset, TactTokens.space5))
            .padding(.vertical, min(inset / 2, TactTokens.space3))
            .frame(minWidth: TactTokens.sizeMd, minHeight: TactTokens.sizeMd)
            .foregroundStyle(colors.ink.color(for: scheme))
            .tint(colors.ink.color(for: scheme))
            .background {
                if style != .ghost {
                    shape.fill(colors.fill.color(for: scheme))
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
                            let border = style == .secondary
                                ? TactTokens.colorBorderControl.color(for: scheme)
                                : Color.black.opacity(dark ? 0.12 : 0.22)
                            shape.strokeBorder(border, lineWidth: TactTokens.borderWidth)
                        }
                        .compositingGroup()
                        .shadow(color: .black.opacity(raised ? (dark ? 0.32 : 0.13) : 0), radius: 1, y: 1)
                }
            }
            .contentShape(shape)
            .opacity(pressed ? 0.92 : (enabled || loading ? 1 : 0.5))
            .scaleEffect(pressed && !reduceMotion ? 0.975 : 1)
            .animation(reduceMotion ? nil : TactTokens.easeStandard.animation(duration: product.durationPress),
                       value: pressed)
    }
}

extension TactButtonStyle.Variant {
    func colors(for product: TactTokens.ProductTheme) -> (
        ink: TactTokens.Appearance<UInt32>, fill: TactTokens.Appearance<UInt32>
    ) {
        switch self {
        case .primary: (product.primaryForeground, product.primaryBackground)
        case .secondary: (TactTokens.colorActionSecondaryForeground, TactTokens.colorActionSecondaryBackground)
        case .destructive: (TactTokens.colorActionDestructiveForeground, TactTokens.colorActionDestructiveBackground)
        case .ghost: (TactTokens.colorTextPrimary, TactTokens.colorSurface)
        }
    }
}

/// A labeled action with a caller-owned loading state. Keeps its footprint
/// and accessible name while the native button is disabled.
public struct TactButton: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private let title: String
    private let variant: TactButtonStyle.Variant
    private let icon: TactIcon.Name?
    private let loading: Bool
    private let action: () -> Void

    public init(_ title: String, variant: TactButtonStyle.Variant = .primary,
                icon: TactIcon.Name? = nil, loading: Bool = false, action: @escaping () -> Void) {
        self.title = title
        self.variant = variant
        self.icon = icon
        self.loading = loading
        self.action = action
    }

    public var body: some View {
        Button(role: variant == .destructive ? .destructive : nil, action: action) {
            HStack(spacing: TactTokens.space2) {
                if let icon { TactIcon(icon) }
                Text(title)
            }
            .opacity(loading ? 0 : 1)
            .overlay {
                if loading {
                    if reduceMotion {
                        Text("…")
                    } else {
                        ProgressView().controlSize(.small)
                    }
                }
            }
        }
        .buttonStyle(TactButtonStyle(variant, loading: loading))
        .disabled(loading)
        .accessibilityLabel(Text(title))
        .accessibilityValue(loading ? Text("In progress") : Text(""))
    }
}

/// Icon-only action. The title is the accessible name, including at large text sizes.
public struct TactIconButton: View {
    private let title: String
    private let icon: TactIcon.Name
    private let variant: TactButtonStyle.Variant
    private let action: () -> Void

    public init(_ title: String, icon: TactIcon.Name, variant: TactButtonStyle.Variant = .secondary,
                action: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.variant = variant
        self.action = action
    }

    public var body: some View {
        Button(role: variant == .destructive ? .destructive : nil, action: action) {
            TactIcon(icon)
        }
        .buttonStyle(TactButtonStyle(variant))
        .accessibilityLabel(Text(title))
    }
}
#endif
