import SwiftUI
import TactTokens
import TactUI
import UIKit

/// Three independent previews. Switching products keeps the work in each one.
struct ProductSample: View {
    private enum Product: String, CaseIterable {
        case folio = "Folio", ledger = "Ledger", relay = "Relay"
    }

    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var product = Product.folio
    @State private var minutes = 24
    @State private var unpaidOnly = false
    @State private var byAmount = false
    @State private var completed = false

    var body: some View {
        ScrollView {
            VStack(spacing: TactTokens.space6) {
                if typeSize.isAccessibilitySize {
                    products.pickerStyle(.menu)
                } else {
                    products.pickerStyle(.segmented)
                }
                Group {
                    switch product {
                    case .folio:
                        ReadingPreview(minutes: $minutes).tactProductTheme(.folioV1)
                    case .ledger:
                        InvoicePreview(unpaidOnly: $unpaidOnly, byAmount: $byAmount)
                            .tactProductTheme(.ledgerV1)
                    case .relay:
                        TaskPreview(completed: $completed).tactProductTheme(.relayV1)
                    }
                }
                .animation(reduceMotion ? nil : TactTokens.animationSelection, value: product)
            }
            .padding(TactTokens.space5)
        }
    }

    private var products: some View {
        Picker("Product", selection: $product) {
            ForEach(Product.allCases, id: \.self) { Text($0.rawValue).tag($0) }
        }
    }
}

private struct ReadingPreview: View {
    @Environment(\.colorScheme) private var scheme
    @Binding var minutes: Int
    private let goal = 30

    var body: some View {
        VStack(spacing: TactTokens.space3) {
            Text("Reading today").font(.headline)
            Text("\(minutes) of \(goal) min").font(.largeTitle).monospacedDigit()
                .accessibilityIdentifier("product.minutes")
            Text("Drag the bookmark").font(.subheadline).foregroundStyle(.tint)
            GeometryReader { frame in
                let width = frame.size.width
                let inset = TactTokens.space4
                // Leave room for the ribbon at each end of the page block.
                let track = max(1, width - 2 * inset)
                Canvas { context, size in
                    let paper = Path(roundedRect: CGRect(x: 0, y: 0, width: size.width, height: 40),
                                     cornerRadius: TactTokens.radiusSm)
                    let edge = TactTokens.colorWarning.color(for: scheme)
                    context.fill(paper, with: .color(TactTokens.colorWarningBackground.color(for: scheme)))
                    context.stroke(paper, with: .color(edge.opacity(0.4)))
                    for y in stride(from: 5, to: 40, by: 3) {
                        let line = Path { path in
                            path.move(to: CGPoint(x: 3, y: CGFloat(y)))
                            path.addLine(to: CGPoint(x: size.width - 3, y: CGFloat(y)))
                        }
                        context.stroke(line, with: .color(edge.opacity(0.15)))
                    }
                    let x = inset + track * CGFloat(minutes) / CGFloat(goal)
                    let ribbon = Path { path in
                        path.move(to: CGPoint(x: x - 10, y: 0))
                        path.addLine(to: CGPoint(x: x + 10, y: 0))
                        path.addLine(to: CGPoint(x: x + 10, y: 58))
                        path.addLine(to: CGPoint(x: x, y: 50))
                        path.addLine(to: CGPoint(x: x - 10, y: 58))
                        path.closeSubpath()
                    }
                    let ink = TactTokens.ProductTheme.folioV1.primaryBackground.color(for: scheme)
                    context.fill(ribbon, with: .color(ink))
                }
                .contentShape(Rectangle())
                .simultaneousGesture(DragGesture(minimumDistance: 2).onChanged { drag in
                    guard abs(drag.translation.width) > abs(drag.translation.height) else { return }
                    let fraction = min(1, max(0, (drag.location.x - inset) / track))
                    minutes = Int((fraction * CGFloat(goal)).rounded())
                })
            }
            .frame(height: TactTokens.icon64)
            .accessibilityRepresentation {
                Slider(value: Binding(get: { Double(minutes) }, set: { minutes = Int($0.rounded()) }),
                       in: 0...Double(goal), step: 1) { Text("Bookmark") }
                    .accessibilityValue("\(minutes) of \(goal) minutes")
                    .accessibilityIdentifier("product.bookmark")
            }
            TactButton("Reset preview", variant: .secondary) { minutes = 24 }
                .disabled(minutes == 24)
        }
    }
}

private struct InvoicePreview: View {
    private struct Invoice: Identifiable {
        let id: String
        let customer: String
        let pesos: Int
        let paid: Bool
    }
    private let rows = [
        Invoice(id: "INV-1048", customer: "Forma Studio", pesos: 48000, paid: true),
        Invoice(id: "INV-1047", customer: "Isla Coffee", pesos: 18500, paid: false),
        Invoice(id: "INV-1044", customer: "Sinta Design", pesos: 22500, paid: false)
    ]
    @Binding var unpaidOnly: Bool
    @Binding var byAmount: Bool
    @State private var filtering = false
    @State private var draft = false

    var body: some View {
        let visible = rows.filter { !unpaidOnly || !$0.paid }
        VStack(alignment: .leading, spacing: TactTokens.space3) {
            TactMetric("Outstanding", value: currency(rows.filter { !$0.paid }.reduce(0) { $0 + $1.pesos }))
            ViewThatFits(in: .horizontal) {
                HStack { tools }
                VStack(alignment: .leading) { tools }
            }
            ForEach(byAmount ? visible.sorted { $0.pesos > $1.pesos } : visible) { row in
                Divider()
                TactListRow(row.customer, detail: row.id) {
                    VStack(alignment: .trailing) {
                        Text(currency(row.pesos)).monospacedDigit()
                        TactStatus(row.paid ? "Paid" : "Pending", tone: row.paid ? .success : .warning)
                    }
                }
            }
        }
        .sheet(isPresented: $filtering) {
            NavigationStack {
                Form { Toggle("Unpaid only", isOn: $draft) }
                    .navigationTitle("Invoice filters")
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button("Cancel") { filtering = false }
                        }
                        ToolbarItem(placement: .confirmationAction) {
                            Button("Apply") {
                                unpaidOnly = draft
                                filtering = false
                            }
                        }
                    }
            }
            .presentationDetents([.medium, .large])
        }
    }

    @ViewBuilder private var tools: some View {
        TactButton(unpaidOnly ? "Filters (1)" : "Filters", variant: .secondary) {
            draft = unpaidOnly
            filtering = true
        }
        Menu {
            Picker("Sort invoices", selection: $byAmount) {
                Text("Newest first").tag(false)
                Text("Largest first").tag(true)
            }
        } label: {
            Text(byAmount ? "Largest first" : "Newest first")
            TactIcon(.arrowDown)
        }
        .buttonStyle(TactButtonStyle(.ghost))
    }

    private func currency(_ amount: Int) -> String {
        amount.formatted(.currency(code: "PHP").locale(Locale(identifier: "en_PH")))
    }
}

private struct TaskPreview: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.tactProductTheme) private var product
    @Binding var completed: Bool

    var body: some View {
        TactCard {
            Text("Website launch").font(.headline)
            ProgressView(value: completed ? 6 : 5, total: 6) {
                Text(completed ? "6 of 6 tasks complete" : "5 of 6 tasks complete")
            }
            HStack {
                TactAvatar("Alex Reyes").accessibilityHidden(true)
                VStack(alignment: .leading) {
                    Text("Approve final copy").strikethrough(completed)
                    Text("Alex Reyes").font(.subheadline)
                }
            }
            TactButton(completed ? "Reopen task" : "Complete task", variant: completed ? .secondary : .primary) {
                withAnimation(reduceMotion ? nil : TactTokens.easeStandard.animation(duration: product.durationSelection)) {
                    completed.toggle()
                }
                if completed {
                    UINotificationFeedbackGenerator().notificationOccurred(.success)
                }
            }
        }
    }
}
