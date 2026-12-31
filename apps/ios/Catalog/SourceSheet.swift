import SwiftUI
import TactUI
import UIKit

extension View {
    func swiftSource(_ filename: String) -> some View {
        modifier(SourceSheet(filename: filename))
    }
}

private struct SourceSheet: ViewModifier {
    let filename: String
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
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Copy") {
                        UIPasteboard.general.string = code
                        toast = TactToast("Swift source copied", tone: .success)
                    }
                    .accessibilityIdentifier("catalog.copy")
                }
            }
        } else {
            TactNotice("This build is missing \(filename).swift.", tone: .error).padding()
        }
    }
}
