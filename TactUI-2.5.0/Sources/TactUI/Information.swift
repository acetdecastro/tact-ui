#if canImport(SwiftUI)
import SwiftUI
import TactTokens

/// Always pair a tone with a label that conveys the state without color.
public enum TactTone: CaseIterable, Sendable {
    case neutral, information, success, warning, error

    var colors: (ink: TactTokens.Appearance<UInt32>, fill: TactTokens.Appearance<UInt32>) {
        switch self {
        case .neutral: (TactTokens.colorTextPrimary, TactTokens.colorSurfaceSubtle)
        case .information: (TactTokens.colorInformation, TactTokens.colorInformationBackground)
        case .success: (TactTokens.colorSuccess, TactTokens.colorSuccessBackground)
        case .warning: (TactTokens.colorWarning, TactTokens.colorWarningBackground)
        case .error: (TactTokens.colorError, TactTokens.colorErrorBackground)
        }
    }
}

public struct TactStatus: View {
    @Environment(\.colorScheme) private var scheme
    private let title: String
    private let tone: TactTone

    public init(_ title: String, tone: TactTone = .neutral) {
        self.title = title
        self.tone = tone
    }

    public var body: some View {
        Text(title)
            .font(.subheadline.weight(.medium))
            .padding(.vertical, TactTokens.space1)
            .padding(.horizontal, TactTokens.space3)
            .foregroundStyle(tone.colors.ink.color(for: scheme))
            .background(tone.colors.fill.color(for: scheme),
                        in: RoundedRectangle(cornerRadius: TactTokens.radiusLg, style: .continuous))
    }
}

/// Pass a preformatted number, duration or currency value in the user's locale.
public struct TactMetric: View {
    @Environment(\.tactProductTheme) private var product
    @Environment(\.colorScheme) private var scheme
    private let label: String
    private let value: String

    public init(_ label: String, value: String) {
        self.label = label
        self.value = value
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: TactTokens.space1) {
            Text(label).font(.subheadline).foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            Text(value).font(.system(.largeTitle, design: product.fontDesign, weight: .medium))
                .monospacedDigit()
        }
        .accessibilityElement(children: .combine)
    }
}

/// The host owns photo loading. Hide the avatar from accessibility if
/// the adjacent row already displays this name.
public struct TactAvatar: View {
    @Environment(\.colorScheme) private var scheme
    @ScaledMetric(relativeTo: .body) private var size = TactTokens.sizeMd
    private let name: String
    private let image: Image?

    public init(_ name: String, image: Image? = nil) {
        self.name = name.trimmingCharacters(in: .whitespacesAndNewlines)
        self.image = image
    }

    static func initials(for name: String) -> String {
        let letters = name.split(whereSeparator: \.isWhitespace).prefix(2).compactMap(\.first)
        return letters.isEmpty ? "?" : String(letters).uppercased()
    }

    public var body: some View {
        ZStack {
            if let image {
                image.resizable().scaledToFill()
            } else {
                Text(Self.initials(for: name))
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(TactTokens.colorTextPrimary.color(for: scheme))
                    .lineLimit(1)
                    .minimumScaleFactor(0.5)
            }
        }
        .frame(width: size, height: size)
        .background(TactTokens.colorSurfaceSubtle.color(for: scheme))
        .clipShape(Circle())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(name.isEmpty ? Text("Unknown") : Text(name))
        .accessibilityAddTraits(.isImage)
    }
}

/// Keep a trailing status or action alongside the subject when it fits.
/// The host List owns separators, selection and navigation.
public struct TactListRow<Accessory: View>: View {
    @Environment(\.tactProductTheme) private var product
    @Environment(\.colorScheme) private var scheme
    private let title: String
    private let detail: String?
    private let accessory: Accessory

    public init(_ title: String, detail: String? = nil, @ViewBuilder accessory: () -> Accessory) {
        self.title = title
        self.detail = detail
        self.accessory = accessory()
    }

    public init(_ title: String, detail: String? = nil) where Accessory == EmptyView {
        self.init(title, detail: detail) { EmptyView() }
    }

    private var subject: some View {
        VStack(alignment: .leading, spacing: TactTokens.space1) {
            Text(title).font(.body.weight(.medium))
            if let detail {
                Text(detail).font(.subheadline).foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
            }
        }
        .accessibilityElement(children: .combine)
    }

    public var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: TactTokens.space2) {
                subject
                Spacer(minLength: 0)
                accessory
            }
            VStack(alignment: .leading, spacing: TactTokens.space2) {
                subject
                accessory
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, product.rowGap / 2)
    }
}
#endif
