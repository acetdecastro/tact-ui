#if canImport(SwiftUI)
import SwiftUI
import TactTokens
#if os(iOS) || os(tvOS)
import UIKit
#endif

/// Persistent feedback. Supply recovery actions here rather than in a temporary toast.
public struct TactNotice<Actions: View>: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.tactCorners) private var corners
    private let message: String
    private let tone: TactTone
    private let actions: Actions

    public init(_ message: String, tone: TactTone = .neutral, @ViewBuilder actions: () -> Actions) {
        self.message = message
        self.tone = tone
        self.actions = actions()
    }

    public init(_ message: String, tone: TactTone = .neutral) where Actions == EmptyView {
        self.init(message, tone: tone) { EmptyView() }
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: TactTokens.space2) {
            Text(message).foregroundStyle(tone.colors.ink.color(for: scheme))
            actions
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(TactTokens.space4)
        .background(tone.colors.fill.color(for: scheme),
                    in: RoundedRectangle(cornerRadius: corners.surface, style: .continuous))
    }
}

/// Each assignment starts a new confirmation, including repeated messages.
public struct TactToast: Identifiable, Sendable {
    public let id = UUID()
    public let message: String
    public let tone: TactTone

    public init(_ message: String, tone: TactTone = .neutral) {
        self.message = message
        self.tone = tone
    }
}

public extension View {
    /// Shows the latest brief confirmation at the bottom of a screen.
    /// Keep critical information and actions in a persistent TactNotice.
    func tactToast(_ toast: Binding<TactToast?>) -> some View {
        safeAreaInset(edge: .bottom) {
            if let current = toast.wrappedValue {
                ToastBanner(current: current, toast: toast).id(current.id)
            }
        }
    }
}

private struct ToastBanner: View {
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    let current: TactToast
    @Binding var toast: TactToast?

    private func dismiss() {
        if toast?.id == current.id { toast = nil }
    }

    var body: some View {
        TactNotice(current.message, tone: current.tone) {
            if voiceOver { Button("Dismiss", action: dismiss) }
        }
        .padding(TactTokens.space4)
        .task(id: voiceOver) {
            if voiceOver {
                #if os(iOS) || os(tvOS)
                UIAccessibility.post(notification: .announcement, argument: current.message)
                #endif
                return
            }
            do {
                try await Task.sleep(for: .seconds(4))
                dismiss()
            } catch {
                // Replacing a confirmation or leaving the screen cancels its timer.
            }
        }
    }
}

/// A static loading placeholder. Exposes one meaningful label for the group.
public struct TactSkeleton: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.tactCorners) private var corners
    @ScaledMetric private var height = TactTokens.typeBody
    private let label: String
    private let lines: Int

    public init(_ label: String, lines: Int = 3) {
        self.label = label
        self.lines = max(1, lines)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: TactTokens.space3) {
            ForEach(0..<lines, id: \.self) { index in
                RoundedRectangle(cornerRadius: corners.item, style: .continuous)
                    .fill(TactTokens.colorSurfaceSubtle.color(for: scheme))
                    .frame(height: height)
                    .padding(.trailing, index == lines - 1 && lines > 1 ? TactTokens.space12 : 0)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(label))
    }
}

public struct TactEmptyState<Actions: View>: View {
    @Environment(\.colorScheme) private var scheme
    private let title: String
    private let detail: String
    private let actions: Actions

    public init(_ title: String, detail: String, @ViewBuilder actions: () -> Actions) {
        self.title = title
        self.detail = detail
        self.actions = actions()
    }

    public init(_ title: String, detail: String) where Actions == EmptyView {
        self.init(title, detail: detail) { EmptyView() }
    }

    public var body: some View {
        VStack(spacing: TactTokens.space3) {
            Text(title).font(.headline).accessibilityAddTraits(.isHeader)
            Text(detail).foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            actions
        }
        .multilineTextAlignment(.center)
        .padding(.vertical, TactTokens.space6)
        .frame(maxWidth: .infinity)
    }
}
#endif
