import SwiftUI
import TactTokens
import TactUI

/// Optical geometry follows the 120 × 76 place card in the web starter.
struct PlaceCard: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.tactProductTheme) private var product

    var body: some View {
        let ink = product.primaryBackground.color(for: scheme)
        let paper = TactTokens.colorSurfaceRaised.color(for: scheme)
        Canvas { context, _ in
            let fold = Path { path in
                path.move(to: CGPoint(x: 95, y: 12))
                path.addLine(to: CGPoint(x: 108, y: 59))
                path.addQuadCurve(to: CGPoint(x: 105, y: 62), control: CGPoint(x: 109, y: 62))
                path.addLine(to: CGPoint(x: 80, y: 62))
                path.closeSubpath()
            }
            let face = Path { path in
                path.move(to: CGPoint(x: 28, y: 12))
                path.addLine(to: CGPoint(x: 95, y: 12))
                path.addLine(to: CGPoint(x: 82, y: 59))
                path.addQuadCurve(to: CGPoint(x: 78, y: 62), control: CGPoint(x: 81, y: 62))
                path.addLine(to: CGPoint(x: 15, y: 62))
                path.addQuadCurve(to: CGPoint(x: 12, y: 59), control: CGPoint(x: 11, y: 62))
                path.addLine(to: CGPoint(x: 24, y: 15))
                path.addQuadCurve(to: CGPoint(x: 28, y: 12), control: CGPoint(x: 25, y: 12))
                path.closeSubpath()
            }
            context.fill(fold, with: .color(ink.opacity(0.35)))
            context.stroke(fold, with: .color(ink.opacity(0.6)), lineWidth: TactTokens.borderWidth)
            context.drawLayer { layer in
                layer.addFilter(.shadow(color: ink.opacity(0.18), radius: 2, y: 2))
                layer.fill(face, with: .color(paper))
            }
            context.fill(face, with: .linearGradient(
                Gradient(colors: [ink.opacity(0.04), ink.opacity(0.14)]),
                startPoint: CGPoint(x: 60, y: 12), endPoint: CGPoint(x: 60, y: 62)
            ))
            context.stroke(face, with: .color(ink.opacity(0.7)), lineWidth: TactTokens.borderWidth)
            context.stroke(Self.setting, with: .color(ink),
                           style: StrokeStyle(lineWidth: 1.6, lineCap: .round, lineJoin: .round))
        }
        .frame(width: 120, height: 76)
        .accessibilityHidden(true)
    }

    private static let setting = Path { path in
        path.addEllipse(in: CGRect(x: 42, y: 26, width: 22, height: 22))
        path.addEllipse(in: CGRect(x: 46, y: 30, width: 14, height: 14))
        path.move(to: CGPoint(x: 33, y: 27))
        path.addLine(to: CGPoint(x: 33, y: 33))
        path.addCurve(to: CGPoint(x: 39, y: 33),
                      control1: CGPoint(x: 33, y: 38), control2: CGPoint(x: 39, y: 38))
        path.addLine(to: CGPoint(x: 39, y: 27))
        path.move(to: CGPoint(x: 36, y: 27))
        path.addLine(to: CGPoint(x: 36, y: 47))
        path.move(to: CGPoint(x: 71, y: 47))
        path.addLine(to: CGPoint(x: 71, y: 27))
        path.addQuadCurve(to: CGPoint(x: 67, y: 39), control: CGPoint(x: 67, y: 29))
        path.addLine(to: CGPoint(x: 71, y: 39))
    }
}
