import SwiftUI
import TactTokens
import TactUI

struct BillingSample: View {
    private enum Plan: String, CaseIterable {
        case individual = "Individual", team = "Team"
        var monthlyUSD: Int { self == .individual ? 12 : 24 }
        var price: String { monthlyUSD.formatted(.currency(code: "USD")) }
    }

    @State private var current = Plan.individual
    @State private var selected = Plan.individual
    @State private var reviewing = false
    @State private var toast: TactToast?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space5) {
                TactMetric("\(current.rawValue) per month", value: current.price)
                TactNotice("Preview only. You won’t be charged.", tone: .information)
                TactField("Plan") {
                    Picker("Plan", selection: $selected) {
                        ForEach(Plan.allCases, id: \.self) {
                            Text("\($0.rawValue) · \($0.price)").tag($0)
                        }
                    }
                    .pickerStyle(.menu)
                }
                TactButton("Review change") { reviewing = true }
                    .disabled(selected == current)
            }
            .padding()
        }
        .confirmationDialog("Switch to \(selected.rawValue) for \(selected.price) per month?",
                            isPresented: $reviewing, titleVisibility: .visible) {
            Button("Confirm preview") {
                current = selected
                toast = TactToast("Now previewing \(current.rawValue)", tone: .success)
            }
            Button("Cancel", role: .cancel) {}
        }
        .tactToast($toast)
    }
}
