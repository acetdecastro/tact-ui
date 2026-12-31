import SwiftUI
import TactUI
import UIKit

extension View {
    func swiftSource(_ filename: String, opened: Binding<Bool>) -> some View {
        modifier(SourceSheet(filename: filename, opened: opened))
    }
}

private struct SourceSheet: ViewModifier {
    let filename: String
    @Binding var opened: Bool
    @State private var showingSource = false
    @State private var toast: TactToast?

    func body(content: Content) -> some View {
        content
            .toolbar {
                Button("Swift") { showingSource = true }
                    .accessibilityLabel("Show Swift source")
                    .accessibilityIdentifier("catalog.source")
            }
            .sheet(isPresented: $showingSource) {
                NavigationStack {
                    source
                        .navigationTitle("Swift source")
                        .navigationBarTitleDisplayMode(.inline)
                        .toolbar {
                            ToolbarItem(placement: .confirmationAction) {
                                Button("Done") { showingSource = false }
                            }
                        }
                        .tactToast($toast)
                }
            }
    }

    @ViewBuilder private var source: some View {
        if let url = Bundle.main.url(forResource: filename, withExtension: "swift", subdirectory: "Samples"),
           let code = try? String(contentsOf: url, encoding: .utf8) {
            ScrollView([.horizontal, .vertical]) {
                Text(code)
                    .font(.system(.footnote, design: .monospaced))
                    .textSelection(.enabled)
                    .padding()
            }
            .onAppear { opened = true }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Copy") {
                        UIPasteboard.general.string = code
                        toast = TactToast("Swift source copied", tone: .success)
                        UINotificationFeedbackGenerator().notificationOccurred(.success)
                    }
                    .accessibilityIdentifier("catalog.copy")
                }
            }
        } else {
            TactNotice("This build is missing \(filename).swift.", tone: .error).padding()
        }
    }
}
