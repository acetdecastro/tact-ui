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
    @AccessibilityFocusState private var focusStatus: Bool

    private var queueTransition: Animation? {
        reduceMotion ? nil : TactTokens.easeStandard.animation(duration: product.durationTransition)
    }

    private func save(_ edit: Edit, message: String) async {
        guard !store.busy else { return }
        guard await store.sync(edit) else {
            UINotificationFeedbackGenerator().notificationOccurred(.error)
            return
        }
        if case .add(let party) = edit {
            // An acknowledged retry can return a newer snapshot from another host.
            let current = store.parties?.first { $0.id == party.id }
            showingSeated = current?.seated == true
            query = ""
            adding = false
            if current == nil {
                toast = TactToast("\(party.name) joined and is no longer on the list.", tone: .information)
                return
            }
            if showingSeated {
                toast = TactToast("\(party.name) is already seated.", tone: .information)
                return
            }
        } else {
            // The action that had focus has just disappeared.
            focusStatus = true
        }
        toast = TactToast(message, tone: .success)
        UINotificationFeedbackGenerator().notificationOccurred(.success)
    }

    var body: some View {
        NavigationStack {
            if store.needsSignIn {
                SignIn(store: store)
            } else {
                waitlist
            }
        }
        .onReceive(store.$error) { message in
            if let message, !store.needsSignIn {
                UIAccessibility.post(notification: .announcement, argument: message)
            }
        }
        .onChange(of: store.needsSignIn) { ended in
            if ended {
                toast = nil
                query = ""
                showingSeated = false
            }
        }
        .sheet(isPresented: $adding, onDismiss: store.cancelAdd) {
            AddParty(store: store) { party in
                await save(.add(party), message: "\(party.name) joined the waitlist.")
            }
        }
        .tactToast($toast)
    }

    private var waitlist: some View {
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
            if store.shared {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button("Sign out") { Task { await store.signOut() } }
                        .disabled(store.busy)
                }
            }
            if store.canEdit || !store.shared {
                ToolbarItem(placement: .primaryAction) {
                    TactIconButton("Add party", icon: .plus, variant: .ghost) { adding = true }
                        .disabled(!store.canEdit || store.busy)
                        .accessibilityIdentifier("queue.add")
                }
            }
        }
        .confirmationDialog("Clear all seated parties?", isPresented: $confirming, titleVisibility: .visible) {
            Button("Clear seated", role: .destructive) {
                Task { await save(.clear, message: "Cleared seated parties.") }
            }
        } message: {
            Text(store.shared
                ? "Remove seated names for everyone. Waiting parties will stay."
                : "Remove all seated names from this device. Waiting parties will stay.")
        }
    }

    @ViewBuilder private func queue(_ list: [Party]) -> some View {
        let waiting = list.filter { !$0.seated }
        let term = query.trimmingCharacters(in: .whitespacesAndNewlines)
        let visible = list.filter {
            $0.seated == showingSeated && (term.isEmpty || $0.name.localizedStandardContains(term))
        }
        let content = List {
            Section {
                if store.shared {
                    TactListRow(store.canEdit ? "Shared · Host" : "Shared · View only") {
                        TactButton("Refresh", variant: .secondary, loading: store.activity == .refresh) {
                            Task {
                                if await store.sync() { toast = TactToast("Waitlist updated.") }
                            }
                        }
                    }
                }
                if let error = store.error, !adding {
                    TactNotice(error, tone: .error)
                }
                ViewThatFits(in: .horizontal) {
                    HStack { totals(waiting) }
                    VStack(alignment: .leading) { totals(waiting) }
                }
                .foregroundStyle(product.primaryBackground.color(for: scheme))
                .contentTransition(reduceMotion ? .identity : .numericText())
                if textSize.isAccessibilitySize {
                    statusPicker.pickerStyle(.menu)
                } else {
                    statusPicker.pickerStyle(.segmented)
                }
            }
            Section {
                if visible.isEmpty { emptyQueue(searching: !term.isEmpty) }
                ForEach(visible) { party in
                    TactListRow(party.name, detail: party.size == 1 ? "1 guest" : "\(party.size) guests") {
                        if store.canEdit {
                            TactButton(party.seated ? "Return" : "Seat", variant: .secondary,
                                       loading: store.activity == .move(party.id)) {
                                let result = party.seated ? "returned to the waitlist" : "was seated"
                                Task { await save(.move(party), message: "\(party.name) \(result).") }
                            }
                            .accessibilityLabel("\(party.seated ? "Return" : "Seat") \(party.name)")
                        }
                    }
                }
                if store.canEdit && showingSeated && !visible.isEmpty && term.isEmpty {
                    if store.activity == .clear {
                        ProgressView("Clearing seated parties")
                    } else {
                        Button("Clear seated parties", role: .destructive) { confirming = true }
                    }
                }
            } footer: {
                Text(store.shared
                    ? "Refresh to see changes from other devices."
                    : "Saved on this device only. Clear seated parties at the end of service.")
                    .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            }
        }
        .disabled(store.busy)
        .animation(queueTransition, value: showingSeated)
        .animation(queueTransition, value: store.version)
        if list.isEmpty && query.isEmpty {
            content
        } else {
            content.searchable(text: $query, prompt: "Find a guest")
        }
    }

    private var statusPicker: some View {
        Picker("Party status", selection: $showingSeated) {
            Text("Waiting").tag(false)
            Text("Seated").tag(true)
        }
        .accessibilityFocused($focusStatus)
    }

    @ViewBuilder private func emptyQueue(searching: Bool) -> some View {
        if searching {
            TactEmptyState("No matching guests", detail: "Check the name or clear the search.") {
                TactButton("Clear search", variant: .secondary) { query = "" }
            }
        } else if showingSeated {
            TactEmptyState("No parties seated", detail: "Seated parties appear here until you clear them.") {
                TactButton("Show waiting", variant: .secondary) {
                    showingSeated = false
                    focusStatus = true
                }
            }
        } else {
            VStack(spacing: 0) {
                if !textSize.isAccessibilitySize {
                    PlaceCard().padding(.top, TactTokens.space3)
                }
                TactEmptyState("Nobody waiting", detail: store.canEdit
                               ? "Track walk-ins as they arrive." : "A host can add a party.") {
                    if store.canEdit {
                        TactButton("Add a party") { adding = true }
                            .accessibilityIdentifier("queue.firstParty")
                    }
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
