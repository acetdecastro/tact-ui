import SwiftUI
import TactTokens
import TactUI

struct FeedbackSample: View {
    private enum Connection { case offline, loading, ready }

    @State private var connection = Connection.offline
    @State private var toast: TactToast?
    @State private var unreadOnly = true

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space5) {
                Text("Inbox").font(.title2.weight(.medium)).accessibilityAddTraits(.isHeader)
                Toggle("Unread only", isOn: $unreadOnly)
                    .tint(TactTokens.colorInformation.color(for: .light))
                switch connection {
                case .offline:
                    TactNotice("You’re offline. Reconnect to check your messages.", tone: .warning) {
                        TactButton("Try again", variant: .secondary) { connection = .loading }
                            .accessibilityIdentifier("feedback.retry")
                    }
                case .loading:
                    TactSkeleton("Checking messages")
                case .ready:
                    if unreadOnly {
                        TactEmptyState("All caught up", detail: "There are no unread messages.") {
                            TactButton("Show all messages", variant: .secondary) { unreadOnly = false }
                        }
                    } else {
                        TactListRow("Studio team", detail: "Your invitation was accepted.")
                    }
                    Divider()
                    Button("Simulate offline") {
                        toast = nil
                        connection = .offline
                    }
                    .buttonStyle(TactButtonStyle(.ghost))
                }
            }
            .padding()
        }
        .task(id: connection) {
            guard connection == .loading else { return }
            do { try await Task.sleep(for: .seconds(1)) } catch { return }
            connection = .ready
            toast = TactToast("Back online", tone: .success)
        }
        .tactToast($toast)
    }
}
