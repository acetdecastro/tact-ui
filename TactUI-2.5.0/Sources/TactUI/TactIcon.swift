#if canImport(SwiftUI)
import SwiftUI
import TactTokens

/// A decorative Kubai Line glyph. Supply the accessible name on the owning control.
public struct TactIcon: View {
    public enum Name: CaseIterable {
        case arrowDown, arrowUp, check, plus
    }

    private let name: Name
    @ScaledMetric private var size: CGFloat

    public init(_ name: Name, size: CGFloat = TactTokens.iconControl) {
        self.name = name
        _size = ScaledMetric(wrappedValue: size)
    }

    public var body: some View {
        let scale = size / 24
        name.path.applying(CGAffineTransform(scaleX: scale, y: scale))
            .stroke(style: StrokeStyle(lineWidth: CGFloat(TactTokens.iconStroke) * scale,
                                       lineCap: .round, lineJoin: .round))
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}
#endif
