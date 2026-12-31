import SwiftUI
import TactTokens
import TactUI
import UIKit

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
    @Environment(\.tactProductTheme) private var product
    @Environment(\.dynamicTypeSize) private var textSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var showingSeated = false
    @State private var adding = false
    @State private var confirming = false
    @State private var query = ""
    @State private var toast: TactToast?

    private var queueTransition: Animation? {
        reduceMotion ? nil : TactTokens.easeStandard.animation(duration: product.durationTransition)
    }

    @discardableResult
    private func save(_ list: [Party], message: String) -> Bool {
        do {
            try withAnimation(queueTransition) { try store.save(list) }
            toast = TactToast(message, tone: .success)
            UINotificationFeedbackGenerator().notificationOccurred(.success)
            return true
        } catch {
            // The add sheet shows its own retry message alongside the unsaved draft.
            if !adding { toast = TactToast("Could not save the waitlist.", tone: .error) }
            UINotificationFeedbackGenerator().notificationOccurred(.error)
            return false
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
                    guard let list = store.parties,
                          save(list + [party], message: "\(party.name) joined the waitlist.") else { return false }
                    showingSeated = false
                    query = ""
                    adding = false
                    return true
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

    @ViewBuilder private func queue(_ list: [Party]) -> some View {
        let waiting = list.filter { !$0.seated }
        let term = query.trimmingCharacters(in: .whitespacesAndNewlines)
        let visible = list.filter {
            $0.seated == showingSeated && (term.isEmpty || $0.name.localizedStandardContains(term))
        }
        let content = List {
            Section {
                ViewThatFits(in: .horizontal) {
                    HStack { totals(waiting) }
                    VStack(alignment: .leading) { totals(waiting) }
                }
                .foregroundStyle(product.primaryBackground.color(for: scheme))
                .contentTransition(reduceMotion ? .identity : .numericText())
                Picker("Party status", selection: $showingSeated) {
                    Text("Waiting").tag(false)
                    Text("Seated").tag(true)
                }.pickerStyle(.segmented)
            }
            Section {
                if visible.isEmpty { emptyQueue(searching: !term.isEmpty) }
                ForEach(visible) { party in
                    TactListRow(party.name, detail: party.size == 1 ? "1 guest" : "\(party.size) guests") {
                        Button(party.seated ? "Return" : "Seat") {
                            guard var latest = store.parties,
                                  let index = latest.firstIndex(where: { $0.id == party.id }),
                                  latest[index].seated == party.seated else { return }
                            latest[index].seated.toggle()
                            let result = party.seated ? "returned to the waitlist" : "was seated"
                            save(latest, message: "\(party.name) \(result).")
                        }
                        .buttonStyle(TactButtonStyle(.secondary))
                        .accessibilityLabel("\(party.seated ? "Return" : "Seat") \(party.name)")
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
        .animation(queueTransition, value: showingSeated)
        if list.isEmpty && query.isEmpty {
            content
        } else {
            content.searchable(text: $query, prompt: "Find a guest")
        }
    }

    @ViewBuilder private func emptyQueue(searching: Bool) -> some View {
        if searching {
            TactEmptyState("No matching guests", detail: "Check the name or clear the search.") {
                TactButton("Clear search", variant: .secondary) { query = "" }
            }
        } else if showingSeated {
            TactEmptyState("No parties seated", detail: "Seated parties appear here until you clear them.") {
                TactButton("Show waiting", variant: .secondary) { showingSeated = false }
            }
        } else {
            VStack(spacing: 0) {
                if !textSize.isAccessibilitySize {
                    PlaceCard()
                        .padding(.top, TactTokens.space3)
                }
                TactEmptyState("Nobody waiting", detail: "Track walk-ins as they arrive.") {
                    TactButton("Add a party") { adding = true }
                        .accessibilityIdentifier("queue.firstParty")
                }
            }
        }
    }

    @ViewBuilder private func totals(_ waiting: [Party]) -> some View {
        TactMetric("Parties waiting", value: String(waiting.count))
            .frame(maxWidth: .infinity, alignment: .leading)
        TactMetric("Guests waiting", value: String(waiting.reduce(0) { $0 + $1.size }))
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}
