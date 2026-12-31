import SwiftUI
import TactTokens
import TactUI

struct OnboardingSample: View {
    private enum Step { case signIn, setup, ready }
    @State private var step = Step.signIn
    @State private var code = ""
    @State private var invalid = false
    @State private var name = ""
    @FocusState private var focused: Bool

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space5) {
                switch step {
                case .signIn:
                    Text("Sign in to Studio").font(.title2.weight(.medium))
                    TactNotice("Local preview only. Use the sample code 2468.", tone: .information)
                    TactField("Sample code", error: invalid ? "Try the sample code 2468." : nil) {
                        SecureField("Four digits", text: $code)
                            .keyboardType(.numberPad)
                            .focused($focused)
                    }
                    TactButton("Continue") {
                        // Replace this local preview with your authentication provider.
                        invalid = code != "2468"
                        code = ""
                        if invalid { focused = true } else { step = .setup }
                    }
                case .setup:
                    Text("Create your workspace").font(.title2.weight(.medium))
                    TactField("Workspace name") { TextField("Name", text: $name) }
                    let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
                    TactButton("Create workspace") {
                        name = trimmed
                        step = .ready
                    }
                    .disabled(trimmed.isEmpty)
                    Button("Back") { step = .signIn }
                case .ready:
                    TactNotice("\(name) is ready.", tone: .success)
                    TactButton("Sign out", variant: .secondary) {
                        name = ""
                        step = .signIn
                    }
                }
            }
            .padding()
        }
    }
}
