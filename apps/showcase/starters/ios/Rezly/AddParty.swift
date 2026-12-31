import SwiftUI
import TactTokens
import TactUI

struct SignIn: View {
    @ObservedObject var store: WaitlistStore
    @Environment(\.colorScheme) private var scheme
    @State private var code = ""
    @FocusState private var focused: Bool
    @AccessibilityFocusState(for: .voiceOver) private var codeFocused: Bool

    private func submit() {
        guard !store.busy, !code.isEmpty else { return }
        Task {
            await store.signIn(code)
            code = ""
            focused = store.needsSignIn
            codeFocused = store.needsSignIn
        }
    }

    var body: some View {
        Form {
            Section {
                TactField("Access code", error: store.error) {
                    SecureField("Enter code", text: $code)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .focused($focused)
                        .accessibilityFocused($codeFocused)
                        .onSubmit(submit)
                        .disabled(store.busy)
                        .accessibilityIdentifier("queue.code")
                }
                TactButton("Sign in", loading: store.busy, action: submit)
                    .disabled(code.isEmpty)
            } footer: {
                Text("Use your host or viewer code to open the shared waitlist.")
                    .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            }
        }
        .navigationTitle("Shared waitlist")
        .onAppear { codeFocused = store.error != nil }
    }
}

struct AddParty: View {
    @ObservedObject var store: WaitlistStore
    @Environment(\.colorScheme) private var scheme
    let add: (Party) async -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var partyID = UUID()
    @State private var name = ""
    @State private var size = 2
    private var guest: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var tooLong: Bool { (store.shared ? guest.utf16.count : guest.count) > 80 }

    var body: some View {
        NavigationStack {
            Group {
                if store.needsSignIn {
                    // Keep the draft in the sheet during reauthentication.
                    SignIn(store: store)
                } else if store.canEdit {
                    form
                } else {
                    TactNotice("Only a host can add parties.", tone: .information).padding()
                }
            }
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }.disabled(store.busy)
                }
            }
        }
        .interactiveDismissDisabled(store.busy)
    }

    private var form: some View {
        Form {
            Section {
                TactField("Guest name", error: tooLong ? "Use 80 characters or fewer." : nil) {
                    TextField("Name", text: $name)
                        .textContentType(.name)
                        .accessibilityIdentifier("queue.guest")
                }
                Stepper("Party size: \(size)", value: $size, in: 1...12)
            } footer: {
                Text(store.shared
                    ? "The party will join the end of the shared waitlist."
                    : "The party will join the end of the waitlist on this device.")
                    .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            }
            .disabled(store.busy || store.retryingAdd)
            if let error = store.error {
                TactNotice(error, tone: .error)
            }
            TactButton(store.retryingAdd ? "Retry" : "Join waitlist",
                       icon: .plus, loading: store.busy) {
                let party = Party(id: partyID, name: guest, size: size)
                Task { await add(party) }
            }
            .disabled(guest.isEmpty || tooLong)
        }
        .navigationTitle("Add a party")
    }
}
