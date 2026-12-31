import SwiftUI
import TactTokens
import TactUI

@main
struct RezlyApp: App {
    @StateObject private var store = WaitlistStore()

    var body: some Scene {
        WindowGroup { WaitlistView(store: store).tactProductTheme(.rezlyV1) }
    }
}

struct WaitlistView: View {
    @ObservedObject var store: WaitlistStore
    @Environment(\.colorScheme) private var scheme
    @State private var showingSeated = false
    @State private var adding = false
    @State private var confirming = false
    @State private var query = ""
    @State private var toast: TactToast?

    private func save(_ list: [Party], message: String) {
        do {
            try store.save(list)
            toast = TactToast(message, tone: .success)
        } catch {
            toast = TactToast("Could not save the waitlist.", tone: .error)
        }
    }

    var body: some View {
        NavigationStack {
            Group {
                if let parties = store.parties {
                    queue(parties)
                } else {
                    TactNotice("Could not read your waitlist. The original data is still on this device.",
                               tone: .error).padding()
                }
            }
            .navigationTitle("Waitlist")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    TactIconButton("Add party", icon: .plus, variant: .ghost) { adding = true }
                        .disabled(store.parties == nil)
                        .accessibilityIdentifier("queue.add")
                }
            }
            .sheet(isPresented: $adding) {
                AddParty { party in
                    guard let list = store.parties else { return }
                    save(list + [party], message: "\(party.name) joined the waitlist.")
                    showingSeated = false
                    query = ""
                    adding = false
                }
            }
            .confirmationDialog("Clear all seated parties?", isPresented: $confirming, titleVisibility: .visible) {
                Button("Clear seated", role: .destructive) {
                    guard let list = store.parties else { return }
                    save(list.filter { !$0.seated }, message: "Cleared seated parties.")
                }
            } message: {
                Text("Remove all seated names from this device. Waiting parties will stay.")
            }
        }
        .tactToast($toast)
    }

    private func queue(_ list: [Party]) -> some View {
        let waiting = list.filter { !$0.seated }
        let term = query.trimmingCharacters(in: .whitespacesAndNewlines)
        let visible = list.filter {
            $0.seated == showingSeated && (term.isEmpty || $0.name.localizedStandardContains(term))
        }
        return List {
            Section {
                ViewThatFits(in: .horizontal) {
                    HStack { totals(waiting) }
                    VStack(alignment: .leading) { totals(waiting) }
                }
                Picker("Party status", selection: $showingSeated) {
                    Text("Waiting").tag(false)
                    Text("Seated").tag(true)
                }.pickerStyle(.segmented)
            }
            Section {
                if visible.isEmpty {
                    if !term.isEmpty {
                        TactEmptyState("No matching guests", detail: "Check the name or clear the search.") {
                            TactButton("Clear search", variant: .secondary) { query = "" }
                        }
                    } else if showingSeated {
                        TactEmptyState("No parties seated", detail: "Seated parties appear here until you clear them.")
                    } else {
                        TactEmptyState("Nobody waiting", detail: "Add a party when guests arrive.")
                    }
                }
                ForEach(visible) { party in
                    TactListRow(party.name, detail: party.size == 1 ? "1 guest" : "\(party.size) guests") {
                        Button(showingSeated ? "Return" : "Seat") {
                            guard var latest = store.parties,
                                  let index = latest.firstIndex(where: { $0.id == party.id }) else { return }
                            latest[index].seated = !showingSeated
                            let result = showingSeated ? "returned to the waitlist" : "was seated"
                            save(latest, message: "\(party.name) \(result).")
                        }
                        .buttonStyle(TactButtonStyle(.secondary))
                        .accessibilityLabel("\(showingSeated ? "Return" : "Seat") \(party.name)")
                    }
                }
                if showingSeated && !visible.isEmpty && term.isEmpty {
                    Button("Clear seated parties", role: .destructive) { confirming = true }
                }
            } footer: {
                Text("Saved on this device only. Clear seated parties at the end of service.")
                    .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            }
        }
        .searchable(text: $query, prompt: "Find a guest")
    }

    @ViewBuilder private func totals(_ waiting: [Party]) -> some View {
        TactMetric("Parties waiting", value: String(waiting.count))
            .frame(maxWidth: .infinity, alignment: .leading)
        TactMetric("Guests waiting", value: String(waiting.reduce(0) { $0 + $1.size }))
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}
