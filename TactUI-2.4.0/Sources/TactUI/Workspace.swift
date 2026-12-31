#if canImport(SwiftUI)
import SwiftUI
import TactTokens

/// Compact values share the web chart's zero baseline.
public struct TactSparkline: View {
    let values: [Double]
    let label: String

    public init(_ values: [Double], label: String) {
        self.values = values.filter { $0.isFinite }
        self.label = label
    }

    public var body: some View {
        Canvas { context, size in
            guard let first = values.first else { return }
            let low = min(0, values.min() ?? 0)
            let high = max(0, values.max() ?? 0)
            let points = values.count == 1 ? [first, first] : values
            var line = Path()
            for (index, value) in points.enumerated() {
                let fraction = high == low ? 0 : (value - low) / (high - low)
                let point = CGPoint(x: size.width * CGFloat(index) / CGFloat(points.count - 1),
                                    y: 1 + (size.height - 2) * (1 - CGFloat(fraction)))
                if index == 0 { line.move(to: point) } else { line.addLine(to: point) }
            }
            context.stroke(line, with: .foreground, lineWidth: 2)
        }
        .frame(height: TactTokens.space8)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(values.map { $0.formatted() }.joined(separator: ", ")))
    }
}

public struct TactTrend: View {
    @Environment(\.colorScheme) private var scheme
    let change: Int
    let unit: String
    let label: String

    public init(change: Int, unit: String = "", label: String) {
        self.change = change
        self.unit = unit
        self.label = label
    }

    public var body: some View {
        let delta = change == 0 ? "No change" : "\(change > 0 ? "+" : "")\(change)\(unit)"
        HStack(spacing: TactTokens.space1) {
            if change != 0 {
                TactIcon(change > 0 ? .arrowUp : .arrowDown, size: TactTokens.icon16)
            }
            Text("\(delta) \(label)")
        }
        .font(.subheadline).monospacedDigit().foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
    }
}

public struct TactActionBar<Actions: View>: View {
    let count: Int
    let clear: () -> Void
    let actions: Actions

    public init(count: Int, clear: @escaping () -> Void, @ViewBuilder actions: () -> Actions) {
        self.count = count
        self.clear = clear
        self.actions = actions()
    }

    @ViewBuilder public var body: some View {
        if count > 0 {
            TactCard {
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: TactTokens.space3) { controls }
                    VStack(alignment: .leading, spacing: TactTokens.space2) { controls }
                }
            }
        }
    }

    @ViewBuilder private var controls: some View {
        Text("\(count) selected").monospacedDigit()
        actions
        Button("Clear selection", action: clear)
    }
}
#endif
