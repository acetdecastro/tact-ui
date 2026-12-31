import SwiftUI
import TactTokens
import TactUI
import UIKit

struct ActionsSample: View {
    @Environment(\.dynamicTypeSize) private var textSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.tactProductTheme) private var product
    @State private var seats = 1
    @State private var saved = 0
    @State private var saving = false
    @State private var toast: TactToast?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space6) {
                TactMetric("Seats in this booking", value: seats.formatted())
                    .contentTransition(reduceMotion ? .identity : .numericText())
                    .animation(reduceMotion ? nil : TactTokens.easeStandard.animation(duration: product.durationSelection),
                               value: seats)
                let layout = textSize.isAccessibilitySize
                    ? AnyLayout(VStackLayout(alignment: .leading))
                    : AnyLayout(HStackLayout())
                layout {
                    TactIconButton("Add one seat", icon: .plus) { seats += 1 }
                        .accessibilityIdentifier("actions.add")
                    TactButton("Remove one", variant: .destructive) { seats -= 1 }
                        .disabled(seats == 0)
                }
                TactActionBar(count: seats, clear: { seats = 0 }) {
                    Button("Double") { seats *= 2 }
                        .buttonStyle(TactButtonStyle(.secondary))
                        .disabled(seats > 50)
                }
                TactButton("Save booking", icon: .check, loading: saving) { saving = true }
                    .accessibilityIdentifier("actions.save")
                    .disabled(seats == saved)
                Button("Restore saved seats") { seats = saved }
                    .buttonStyle(TactButtonStyle(.ghost))
                    .disabled(seats == saved)
            }
            .disabled(saving)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
        }
        .task(id: saving) {
            guard saving else { return }
            // Simulate a cancellable save. Assign the confirmation only on success.
            do { try await Task.sleep(for: .seconds(1)) } catch { return }
            saved = seats
            saving = false
            toast = TactToast("Booking saved", tone: .success)
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        }
        .tactToast($toast)
    }
}
