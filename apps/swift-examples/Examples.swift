#if canImport(SwiftUI) && (os(iOS) || os(macOS))
import SwiftUI
import TactTokens
import TactUI

struct ReadingGoal: View {
    @State private var minutes = 15
    private let goal = 30

    var body: some View {
        VStack(alignment: .leading, spacing: TactTokens.space3) {
            Text("Reading today").font(.headline)
            ProgressView(value: Double(min(minutes, goal)), total: Double(goal)) {
                Text("\(minutes) of \(goal) minutes").monospacedDigit()
            }
            TactSparkline([8, 12, Double(minutes)], label: "Reading minutes")
            TactTrend(change: minutes - 12, unit: " min", label: "vs yesterday")
            Button { minutes += 5 } label: {
                Label { Text("Log 5 minutes") } icon: { TactIcon(.plus) }
            }
            .buttonStyle(TactButtonStyle())
        }
    }
}

struct InvoiceStatus: View {
    @Environment(\.colorScheme) private var scheme
    @State private var paid = false

    var body: some View {
        VStack(alignment: .leading, spacing: TactTokens.space3) {
            Text("Invoice INV-1048").font(.headline)
            Text(paid ? "Paid" : "Pending")
                .font(.subheadline.weight(.medium))
                .foregroundStyle((paid ? TactTokens.colorSuccess : TactTokens.colorWarning).color(for: scheme))
                .padding(.horizontal, TactTokens.space3)
                .padding(.vertical, TactTokens.space1)
                .background((paid ? TactTokens.colorSuccessBackground : TactTokens.colorWarningBackground)
                    .color(for: scheme), in: Capsule())
            Button { paid.toggle() } label: {
                ZStack {
                    Label { Text("Mark as paid") } icon: { TactIcon(.check) }
                        .opacity(paid ? 0 : 1).accessibilityHidden(paid)
                    Text("Undo payment")
                        .opacity(paid ? 1 : 0).accessibilityHidden(!paid)
                }
            }
            .buttonStyle(TactButtonStyle())
        }
    }
}

struct FeaturedTask: View {
    @State private var done = false
    @State private var due = Date.now
    @State private var selected = false
    @State private var title = "Review launch copy"

    var body: some View {
        TactCard {
            Text("Website launch").font(.subheadline)
            TextField("Task title", text: $title).font(.headline)
            Toggle("Select task", isOn: $selected)
            TactActionBar(count: selected ? 1 : 0, clear: { selected = false }) {
                Button { done = true; selected = false } label: {
                    Label { Text("Complete") } icon: { TactIcon(.check) }
                }
            }
            DatePicker("Due date", selection: $due, displayedComponents: .date)
            ProgressView(value: done ? 4.0 : 3.0, total: 5) {
                Text(done ? "4 of 5 tasks done" : "3 of 5 tasks done")
            }
            Button { done.toggle() } label: {
                ZStack {
                    Label { Text("Complete task") } icon: { TactIcon(.check) }
                        .opacity(done ? 0 : 1).accessibilityHidden(done)
                    Text("Reopen task")
                        .opacity(done ? 1 : 0).accessibilityHidden(!done)
                }
            }
            .buttonStyle(TactButtonStyle())
        }
    }
}

struct Examples: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space6) {
                ReadingGoal()
                Divider()
                InvoiceStatus()
                Divider()
                FeaturedTask()
            }
            .padding(TactTokens.space4)
        }
    }
}

struct Examples_Previews: PreviewProvider {
    static var previews: some View {
        Examples().preferredColorScheme(.light)
        Examples().preferredColorScheme(.dark).environment(\.dynamicTypeSize, .accessibility3)
    }
}
#endif
