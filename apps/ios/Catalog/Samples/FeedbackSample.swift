import SwiftUI
import TactTokens
import TactUI

struct FeedbackSample: View {
    private enum Connection { case offline, loading, ready }

    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.tactProductTheme) private var product
    @State private var connection = Connection.offline
    @State private var toast: TactToast?
    @State private var unreadOnly = true

    var body: some View {
        let transition = reduceMotion ? nil : TactTokens.easeStandard.animation(duration: product.durationSelection)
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
                        envelope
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
            .animation(transition, value: connection)
            .animation(transition, value: unreadOnly)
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

    private var envelope: some View {
        let ink = TactTokens.colorSuccess.color(for: scheme)
        let paper = TactTokens.colorSuccessBackground.color(for: scheme)
        let shape = RoundedRectangle(cornerRadius: TactTokens.radiusSm)
        return shape.fill(paper)
            .overlay { shape.strokeBorder(ink, lineWidth: TactTokens.borderWidth) }
            .overlay {
                Path { flap in
                    flap.move(to: CGPoint(x: 4, y: 5))
                    flap.addLine(to: CGPoint(x: 26, y: 21))
                    flap.addLine(to: CGPoint(x: 48, y: 5))
                }.stroke(ink, lineWidth: TactTokens.borderWidth)
            }
            .frame(width: 52, height: 36)
            .overlay(alignment: .bottomTrailing) {
                TactIcon(.check, size: TactTokens.icon16)
                    .dynamicTypeSize(.large)
                    .foregroundStyle(paper)
                    .padding(TactTokens.space1)
                    .background(ink, in: Circle())
                    .offset(x: TactTokens.space2, y: TactTokens.space2)
            }
            .frame(maxWidth: .infinity)
            .padding(.top, TactTokens.space3)
            .accessibilityHidden(true)
    }
}
