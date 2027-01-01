#if canImport(SwiftUI)
import SwiftUI
import TactTokens

/// Label and validation for one native input. Apply focus and submit
/// modifiers directly to the supplied TextField, SecureField or Picker.
public struct TactField<Input: View>: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.tactCorners) private var corners
    private let label: String
    private let hint: String?
    private let error: String?
    private let input: Input

    public init(_ label: String, hint: String? = nil, error: String? = nil, @ViewBuilder input: () -> Input) {
        self.label = label
        self.hint = hint
        self.error = error
        self.input = input()
    }

    public var body: some View {
        let border = error == nil ? TactTokens.colorBorderControl : TactTokens.colorError
        VStack(alignment: .leading, spacing: TactTokens.space2) {
            Text(label).font(.subheadline.weight(.medium)).accessibilityHidden(true)
            input
                .padding(.horizontal, TactTokens.space3)
                .padding(.vertical, TactTokens.space2)
                .frame(maxWidth: .infinity, minHeight: TactTokens.sizeMd, alignment: .leading)
                .overlay {
                    RoundedRectangle(cornerRadius: corners.control, style: .continuous)
                        .strokeBorder(border.color(for: scheme), lineWidth: TactTokens.borderWidth)
                        .allowsHitTesting(false)
                }
                .accessibilityLabel(Text(label))
                .accessibilityHint(Text(error == nil ? hint ?? "" : ""))
                // Keep the control's value and name intact, even when spoken hints are off.
                .accessibilityCustomContent(
                    AccessibilityCustomContentKey("Error", id: "tact.field.error"),
                    error.map { Text($0) },
                    importance: .high
                )
            if let message = error ?? hint {
                let ink = error == nil ? TactTokens.colorTextSecondary : TactTokens.colorError
                Text(message)
                    .font(.footnote)
                    .foregroundStyle(ink.color(for: scheme))
            }
        }
    }
}
#endif
