import Charts
import SwiftUI
import TactTokens
import TactUI

struct DataSample: View {
    private struct Session: Identifiable {
        let day: String
        let minutes: Int
        var id: String { day }
    }

    private let sessions = [
        Session(day: "Monday", minutes: 14), Session(day: "Tuesday", minutes: 31),
        Session(day: "Wednesday", minutes: 23), Session(day: "Thursday", minutes: 40),
        Session(day: "Friday", minutes: 35)
    ]
    @State private var query = ""
    @State private var metGoal = false

    private var matches: [Session] {
        sessions.filter {
            (!metGoal || $0.minutes >= 30) && (query.isEmpty || $0.day.localizedStandardContains(query))
        }
    }

    var body: some View {
        List {
            Section("This week") {
                let values = sessions.map(\.minutes)
                TactMetric("Minutes read", value: values.reduce(0, +).formatted())
                TactSparkline(values.map(Double.init), label: "Monday to Friday, minutes read")
                TactTrend(change: values.reduce(0, +) - 126, unit: " min", label: "vs last week")
            }
            Section("Daily sessions") {
                Toggle("At least 30 minutes", isOn: $metGoal)
                    .tint(TactTokens.colorInformation.color(for: .light))
                if matches.isEmpty {
                    TactEmptyState("No matching sessions", detail: "Search for a weekday or clear the goal.") {
                        TactButton("Clear filters", variant: .secondary) {
                            query = ""
                            metGoal = false
                        }
                    }
                } else {
                    Chart(matches) { session in
                        BarMark(x: .value("Day", String(session.day.prefix(3))),
                                y: .value("Minutes", session.minutes))
                            .foregroundStyle(.tint)
                            .accessibilityLabel(session.day)
                            .accessibilityValue("\(session.minutes) minutes")
                    }
                    .frame(height: 180)
                    ForEach(matches) { session in
                        TactListRow(session.day) { Text("\(session.minutes) min").monospacedDigit() }
                    }
                }
            }
        }
        .searchable(text: $query, prompt: "Search weekdays")
    }
}
