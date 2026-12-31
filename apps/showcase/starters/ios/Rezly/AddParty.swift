import SwiftUI
import TactUI

struct AddParty: View {
    let add: (Party) -> Bool
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var size = 2
    @State private var failed = false
    private var guest: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TactField("Guest name", error: guest.count > 80 ? "Use 80 characters or fewer." : nil) {
                        TextField("Name", text: $name)
                            .textContentType(.name)
                            .accessibilityIdentifier("queue.guest")
                    }
                    Stepper("Party size: \(size)", value: $size, in: 1...12)
                } footer: {
                    Text("The party will join the end of the waitlist on this device.")
                }
                if failed {
                    TactNotice("Could not add this party. Your details are here. Try again.", tone: .error)
                }
                TactButton("Join waitlist", icon: .plus) {
                    failed = !add(Party(name: guest, size: size))
                }
                .disabled(guest.isEmpty || guest.count > 80)
            }
            .navigationTitle("Add a party")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
            }
        }
    }
}
