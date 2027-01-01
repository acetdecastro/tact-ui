// Generated from tokens.json. Run npm run tokens to refresh.
#if canImport(CoreGraphics)
import CoreGraphics
#else
import Foundation
#endif

public enum TactTokens {
    public enum ProductTheme: String, Sendable, CaseIterable {
        case standard
        case folioV1 = "folio-v1"
        case ledgerV1 = "ledger-v1"
        case relayV1 = "relay-v1"
        case rezlyV1 = "rezly-v1"

        public var primaryBackground: Appearance<UInt32> {
            switch self {
            case .standard: TactTokens.colorActionPrimaryBackground
            case .folioV1: .init(light: 0x803c38, dark: 0xf1aa98)
            case .ledgerV1: .init(light: 0x195538, dark: 0x88dcaa)
            case .relayV1: .init(light: 0x404181, dark: 0xb3b8ff)
            case .rezlyV1: .init(light: 0x075f62, dark: 0x80ded4)
            }
        }
        public var primaryForeground: Appearance<UInt32> { TactTokens.colorActionPrimaryForeground }

        public var corners: Corners {
            switch self {
            case .standard: .round
            case .folioV1: .soft
            case .ledgerV1: .crisp
            case .relayV1: .round
            case .rezlyV1: .round
            }
        }
        public var rowGap: CGFloat {
            switch self {
            case .standard: TactTokens.densityComfortableRowGap
            case .folioV1: TactTokens.densityComfortableRowGap
            case .ledgerV1: TactTokens.densityCompactRowGap
            case .relayV1: TactTokens.densityCompactRowGap
            case .rezlyV1: TactTokens.densityComfortableRowGap
            }
        }
        public var motionScale: Double {
            switch self {
            case .standard: 1
            case .folioV1: 1
            case .ledgerV1: 0.75
            case .relayV1: 1
            case .rezlyV1: 0.9
            }
        }
        public var durationPress: Double { TactTokens.durationPress * motionScale }
        public var durationSelection: Double { TactTokens.durationSelection * motionScale }
        public var durationTransition: Double { TactTokens.durationTransition * motionScale }
        public var durationGesture: Double { TactTokens.durationGesture * motionScale }

        #if canImport(SwiftUI)
        @available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
        public var fontDesign: Font.Design {
            switch self {
            case .standard: .default
            case .folioV1: .serif
            case .ledgerV1: .default
            case .relayV1: .default
            case .rezlyV1: .rounded
            }
        }
        #endif
    }

    public enum Corners: String, Sendable, CaseIterable {
        case sharp, crisp, round, soft

        public var detail: CGFloat {
            switch self {
            case .sharp: TactTokens.cornersSharpDetail
            case .crisp: TactTokens.cornersCrispDetail
            case .round: TactTokens.cornersRoundDetail
            case .soft: TactTokens.cornersSoftDetail
            }
        }

        public var item: CGFloat {
            switch self {
            case .sharp: TactTokens.cornersSharpItem
            case .crisp: TactTokens.cornersCrispItem
            case .round: TactTokens.cornersRoundItem
            case .soft: TactTokens.cornersSoftItem
            }
        }

        public var control: CGFloat {
            switch self {
            case .sharp: TactTokens.cornersSharpControl
            case .crisp: TactTokens.cornersCrispControl
            case .round: TactTokens.cornersRoundControl
            case .soft: TactTokens.cornersSoftControl
            }
        }

        public var surface: CGFloat {
            switch self {
            case .sharp: TactTokens.cornersSharpSurface
            case .crisp: TactTokens.cornersCrispSurface
            case .round: TactTokens.cornersRoundSurface
            case .soft: TactTokens.cornersSoftSurface
            }
        }

        public var overlay: CGFloat {
            switch self {
            case .sharp: TactTokens.cornersSharpOverlay
            case .crisp: TactTokens.cornersCrispOverlay
            case .round: TactTokens.cornersRoundOverlay
            case .soft: TactTokens.cornersSoftOverlay
            }
        }

        public var display: CGFloat {
            switch self {
            case .sharp: TactTokens.cornersSharpDisplay
            case .crisp: TactTokens.cornersCrispDisplay
            case .round: TactTokens.cornersRoundDisplay
            case .soft: TactTokens.cornersSoftDisplay
            }
        }
    }

    public struct Appearance<Value: Sendable>: Sendable {
        public let light: Value
        public let dark: Value
    }

    public struct Shadow: Sendable {
        public let color: UInt32
        public let alpha: Double
        public let offsetX, offsetY, blur, spread: CGFloat
    }

    public struct TimingCurve: Sendable {
        public let x1, y1, x2, y2: Double
    }

    // Dimensions are points, durations are seconds, colors are opaque 0xRRGGBB sRGB.
    public static let fontSans: String = "Sunghyun Sans"
    public static let typeCaption: CGFloat = 12
    public static let typeLabel: CGFloat = 14
    public static let typeBody: CGFloat = 16
    public static let typeSection: CGFloat = 20
    public static let typeTitle: CGFloat = 28
    public static let typeMetric: CGFloat = 40
    public static let typeDisplay: CGFloat = 48
    public static let typeHero: CGFloat = 64
    public static let weightRegular: Int = 400
    public static let weightMedium: Int = 500
    public static let weightSemibold: Int = 600
    public static let weightBold: Int = 700
    public static let space1: CGFloat = 4
    public static let space2: CGFloat = 8
    public static let space3: CGFloat = 12
    public static let space4: CGFloat = 16
    public static let space5: CGFloat = 20
    public static let space6: CGFloat = 24
    public static let space8: CGFloat = 32
    public static let space12: CGFloat = 48
    public static let space16: CGFloat = 64
    public static let sizeSm: CGFloat = 36
    public static let sizeMd: CGFloat = 44
    public static let sizeLg: CGFloat = 52
    public static let radiusSm: CGFloat = 8
    public static let radiusMd: CGFloat = 12
    public static let radiusLg: CGFloat = 16
    public static let radiusXl: CGFloat = 24
    public static let radius2xl: CGFloat = 32
    public static let radiusXs: CGFloat = 4
    public static let radiusDetail: CGFloat = 4
    public static let radiusItem: CGFloat = 8
    public static let radiusControl: CGFloat = 12
    public static let radiusSurface: CGFloat = 16
    public static let radiusOverlay: CGFloat = 24
    public static let radiusDisplay: CGFloat = 32
    public static let radiusFull: CGFloat = 9999
    public static let cornersSharpDetail: CGFloat = 1
    public static let cornersSharpItem: CGFloat = 2
    public static let cornersSharpControl: CGFloat = 4
    public static let cornersSharpSurface: CGFloat = 6
    public static let cornersSharpOverlay: CGFloat = 8
    public static let cornersSharpDisplay: CGFloat = 12
    public static let cornersCrispDetail: CGFloat = 2
    public static let cornersCrispItem: CGFloat = 4
    public static let cornersCrispControl: CGFloat = 6
    public static let cornersCrispSurface: CGFloat = 8
    public static let cornersCrispOverlay: CGFloat = 12
    public static let cornersCrispDisplay: CGFloat = 16
    public static let cornersRoundDetail: CGFloat = 4
    public static let cornersRoundItem: CGFloat = 8
    public static let cornersRoundControl: CGFloat = 12
    public static let cornersRoundSurface: CGFloat = 16
    public static let cornersRoundOverlay: CGFloat = 24
    public static let cornersRoundDisplay: CGFloat = 32
    public static let cornersSoftDetail: CGFloat = 6
    public static let cornersSoftItem: CGFloat = 12
    public static let cornersSoftControl: CGFloat = 16
    public static let cornersSoftSurface: CGFloat = 20
    public static let cornersSoftOverlay: CGFloat = 28
    public static let cornersSoftDisplay: CGFloat = 36
    public static let borderWidth: CGFloat = 1
    public static let blurBackdrop: CGFloat = 2
    public static let scrollbarThickness: CGFloat = 7
    public static let scrollbarGrab: CGFloat = 11
    public static let scrollbarSpacing: CGFloat = 8
    public static let scrollbarEdge: CGFloat = 32
    public static let scrollbarDelay: Double = 0.4
    public static let scrollbarOpacity: Double = 0.24
    public static let scrollbarHoverBlack: Double = 0.09
    public static let scrollbarPressedBlack: Double = 0.16
    public static let durationPress: Double = 0.12
    public static let durationSelection: Double = 0.18
    public static let durationScrollbar: Double = 0.18
    public static let durationTransition: Double = 0.28
    public static let durationGesture: Double = 0.5
    public static let easeScrollbar: TimingCurve = .init(x1: 0.42, y1: 0, x2: 0.58, y2: 1)
    public static let easeStandard: TimingCurve = .init(x1: 0.2, y1: 0, x2: 0, y2: 1)
    public static let icon16: CGFloat = 16
    public static let icon20: CGFloat = 20
    public static let icon24: CGFloat = 24
    public static let icon32: CGFloat = 32
    public static let icon48: CGFloat = 48
    public static let icon64: CGFloat = 64
    public static let iconControl: CGFloat = 20
    public static let iconStroke: Double = 1.75
    public static let densityComfortableControlHeight: CGFloat = 44
    public static let densityComfortableRowGap: CGFloat = 16
    public static let densityCompactControlHeight: CGFloat = 36
    public static let densityCompactRowGap: CGFloat = 8
    public static let colorCanvas: Appearance<UInt32> = .init(light: 0xffffff, dark: 0x0c0c0c)
    public static let colorSurface: Appearance<UInt32> = .init(light: 0xffffff, dark: 0x0c0c0c)
    public static let colorSurfaceRaised: Appearance<UInt32> = .init(light: 0xffffff, dark: 0x171717)
    public static let colorSurfaceSubtle: Appearance<UInt32> = .init(light: 0xf7f7f7, dark: 0x202020)
    public static let colorTextPrimary: Appearance<UInt32> = .init(light: 0x111111, dark: 0xf5f5f5)
    public static let colorTextSecondary: Appearance<UInt32> = .init(light: 0x535353, dark: 0xd3d3d3)
    public static let colorTextMuted: Appearance<UInt32> = .init(light: 0x686868, dark: 0xadadad)
    public static let colorTextTertiary: Appearance<UInt32> = .init(light: 0x6e6e6e, dark: 0xadadad)
    public static let colorActionPrimaryBackground: Appearance<UInt32> = .init(light: 0x151516, dark: 0xf7f7f7)
    public static let colorActionPrimaryForeground: Appearance<UInt32> = .init(light: 0xffffff, dark: 0x111111)
    public static let colorActionSecondaryBackground: Appearance<UInt32> = .init(light: 0xf7f7f7, dark: 0x303030)
    public static let colorActionSecondaryForeground: Appearance<UInt32> = .init(light: 0x111111, dark: 0xf7f7f7)
    public static let colorActionDestructiveBackground: Appearance<UInt32> = .init(light: 0xa73732, dark: 0xff938c)
    public static let colorActionDestructiveForeground: Appearance<UInt32> = .init(light: 0xffffff, dark: 0x0c0c0c)
    public static let colorBorderSubtle: Appearance<UInt32> = .init(light: 0xebebeb, dark: 0x303030)
    public static let colorBorderControl: Appearance<UInt32> = .init(light: 0x858585, dark: 0x909090)
    public static let colorFocus: Appearance<UInt32> = .init(light: 0x1554aa, dark: 0x89bbff)
    public static let colorSuccess: Appearance<UInt32> = .init(light: 0x24643b, dark: 0x86d59b)
    public static let colorSuccessBackground: Appearance<UInt32> = .init(light: 0xedf8ef, dark: 0x132b1c)
    public static let colorWarning: Appearance<UInt32> = .init(light: 0x845300, dark: 0xf8c16d)
    public static let colorWarningBackground: Appearance<UInt32> = .init(light: 0xfff5dc, dark: 0x342409)
    public static let colorError: Appearance<UInt32> = .init(light: 0xa73732, dark: 0xff938c)
    public static let colorErrorBackground: Appearance<UInt32> = .init(light: 0xfff0ef, dark: 0x381917)
    public static let colorInformation: Appearance<UInt32> = .init(light: 0x1554aa, dark: 0x89bbff)
    public static let colorInformationBackground: Appearance<UInt32> = .init(light: 0xedf4ff, dark: 0x13253e)
    public static let shadowSm: Appearance<Shadow> = .init(
        light: Shadow(color: 0x000000, alpha: 0.08, offsetX: 0, offsetY: 1, blur: 3, spread: 0),
        dark: Shadow(color: 0x000000, alpha: 0.26, offsetX: 0, offsetY: 1, blur: 3, spread: 0)
    )
    public static let shadowMd: Appearance<Shadow> = .init(
        light: Shadow(color: 0x000000, alpha: 0.1, offsetX: 0, offsetY: 4, blur: 16, spread: 0),
        dark: Shadow(color: 0x000000, alpha: 0.36, offsetX: 0, offsetY: 4, blur: 16, spread: 0)
    )
    public static let shadowLg: Appearance<Shadow> = .init(
        light: Shadow(color: 0x000000, alpha: 0.14, offsetX: 0, offsetY: 12, blur: 40, spread: 0),
        dark: Shadow(color: 0x000000, alpha: 0.48, offsetX: 0, offsetY: 12, blur: 40, spread: 0)
    )
    public static let colorScrollbarThumb: Appearance<UInt32> = .init(light: 0xc6c6c6, dark: 0x444444)
    public static let colorScrollbarHover: Appearance<UInt32> = .init(light: 0xb4b4b4, dark: 0x3e3e3e)
    public static let colorScrollbarPressed: Appearance<UInt32> = .init(light: 0xa6a6a6, dark: 0x393939)

    // Original fixture names.
    public static let inkLight: UInt32 = 0x111111
    public static let inkDark: UInt32 = 0xf5f5f5
    public static let radiusMedium: CGFloat = 12
    public static let bodySize: CGFloat = 16
    public static let bodyWeight: Int = 400
}

#if canImport(SwiftUI)
import SwiftUI

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens.Appearance {
    func value(for scheme: ColorScheme) -> Value {
        scheme == .dark ? dark : light
    }
}

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens.Appearance where Value == UInt32 {
    func color(for scheme: ColorScheme) -> Color {
        let rgb = value(for: scheme)
        return Color(.sRGB,
                     red: Double((rgb >> 16) & 0xff) / 255,
                     green: Double((rgb >> 8) & 0xff) / 255,
                     blue: Double(rgb & 0xff) / 255)
    }
}

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens.TimingCurve {
    func animation(duration: Double) -> Animation {
        Animation.timingCurve(x1, y1, x2, y2, duration: duration)
    }
}

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens {
    static let animationPress = easeStandard.animation(duration: durationPress)
    static let animationSelection = easeStandard.animation(duration: durationSelection)
    static let animationScrollbar = easeScrollbar.animation(duration: durationScrollbar)
    static let animationTransition = easeStandard.animation(duration: durationTransition)
    static let animationGesture = easeStandard.animation(duration: durationGesture)
}
#endif
