import SwiftUI
import TactTokens
import TactUI

struct OverlaysSample: View {
    @Environment(\.colorScheme) private var scheme
    @State private var title = "Studio launch"
    @State private var draft = ""
    @State private var editing = false
    @State private var confirming = false
    @State private var deleted = false

    var body: some View {
        ScrollView {
            if deleted {
                TactEmptyState("Project removed", detail: "You can still restore this project.") {
                    TactButton("Undo removal", variant: .secondary) { deleted = false }
                }
            } else {
                TactCard {
                    Text(title).font(.headline).accessibilityAddTraits(.isHeader)
                        .contextMenu {
                            Button("Edit", action: edit)
                            Button("Remove", role: .destructive) { confirming = true }
                        }
                    Text("Touch and hold the project name for shortcuts.")
                        .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
                    TactButton("Edit project", action: edit)
                        .accessibilityIdentifier("overlays.edit")
                    TactButton("Remove project", variant: .destructive) { confirming = true }
                        .accessibilityIdentifier("overlays.delete")
                }
                .padding()
            }
        }
        .sheet(isPresented: $editing) {
            NavigationStack {
                Form {
                    TextField("Project name", text: $draft)
                }
                .navigationTitle("Edit project")
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { editing = false }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        let trimmed = draft.trimmingCharacters(in: .whitespacesAndNewlines)
                        Button("Save") {
                            title = trimmed
                            editing = false
                        }
                        .disabled(trimmed.isEmpty)
                    }
                }
            }
        }
        .confirmationDialog("Remove \(title)?", isPresented: $confirming, titleVisibility: .visible) {
            Button("Remove", role: .destructive) { deleted = true }
            Button("Cancel", role: .cancel) {}
        }
    }

    private func edit() {
        draft = title
        editing = true
    }
}
