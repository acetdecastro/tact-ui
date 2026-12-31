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
            .padding(min(inset, TactTokens.space6))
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
