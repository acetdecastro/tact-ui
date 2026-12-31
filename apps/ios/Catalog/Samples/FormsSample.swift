import SwiftUI
import TactTokens
import TactUI

struct FormsSample: View {
    @State private var name = ""
    @State private var frequency = "Weekly"
    @State private var digest = true
    @State private var attempted = false
    @State private var toast: TactToast?
    @FocusState private var focused: Bool
    @AccessibilityFocusState(for: .voiceOver) private var nameFocused: Bool

    private var trimmed: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var error: String? {
        attempted && trimmed.isEmpty ? "Enter your display name." : nil
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space5) {
                Text("Your profile").font(.title2.weight(.medium)).accessibilityAddTraits(.isHeader)
                TactField("Display name", hint: "Shown to other members.", error: error) {
                    TextField("Full name", text: $name)
                        .textContentType(.name)
                        .focused($focused)
                        .accessibilityFocused($nameFocused)
                        .submitLabel(.done)
                        .onSubmit(save)
                        .accessibilityIdentifier("forms.name")
                }
                Toggle("Email summary", isOn: $digest)
                    .tint(TactTokens.colorInformation.color(for: .light))
                if digest {
                    TactField("Summary frequency") {
                        Picker("Frequency", selection: $frequency) {
                            ForEach(["Daily", "Weekly", "Monthly"], id: \.self) { Text($0) }
                        }
                        .pickerStyle(.menu)
                    }
                }
                TactButton("Save profile", action: save)
                    .accessibilityIdentifier("forms.submit")
            }
            .padding()
        }
        .tactToast($toast)
    }

    private func save() {
        attempted = true
        guard error == nil else {
            toast = nil
            focused = true
            nameFocused = true
            return
        }
        name = trimmed
        focused = false
        attempted = false
        toast = TactToast("Profile updated for \(name)", tone: .success)
    }
}
