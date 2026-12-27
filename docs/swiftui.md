# SwiftUI portability

Add [TactTokens.swift](../packages/tokens/generated/TactTokens.swift) to your Swift target. The file exposes every semantic role and scale in the [resolved manifest](../packages/tokens/generated/manifest.json). The source palette stays private to the generator. Apps can use the scalar values without SwiftUI. Apple builds with SwiftUI also get color resolution and animations.

## A status label

Read the environment in the view so changing appearance updates the background and foreground together. Keep a readable label in both states. Respect Reduce Motion by passing `nil` for the animation.

```swift
import SwiftUI

struct PaymentStatus: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ScaledMetric(relativeTo: .caption) private var inset = TactTokens.space2
    let paid: Bool

    var body: some View {
        let ink = paid ? TactTokens.colorSuccess : TactTokens.colorWarning
        let fill = paid ? TactTokens.colorSuccessBackground : TactTokens.colorWarningBackground

        Text(paid ? "Paid" : "Pending")
            .font(.caption.weight(.medium))
            .foregroundStyle(ink.color(for: scheme))
            .padding(.horizontal, inset)
            .padding(.vertical, inset / 2)
            .background(fill.color(for: scheme), in: Capsule())
            .animation(reduceMotion ? nil : TactTokens.animationSelection, value: paid)
    }
}
```

## Native names and units

Use lower camel case for dot-separated names. The original `inkLight`, `inkDark`, `radiusMedium`, `bodySize` and `bodyWeight` names remain available alongside the generated names.

| Token | Native value |
| --- | --- |
| `color.text.primary` | `TactTokens.colorTextPrimary.color(for: scheme)` returns a SwiftUI color. The `light` and `dark` fields store opaque sRGB as `UInt32` in `0xRRGGBB` form. |
| `space.4`, `size.md`, `radius.md` | `space4`, `sizeMd`, `radiusMd` use `CGFloat` points before scaling. |
| `density.compact.control.height` | `densityCompactControlHeight` and its comfortable counterpart are independent of appearance. Row gaps follow the same pattern. |
| `type.body`, `weight.regular`, `font.sans` | `typeBody` gives the baseline size in points, `weightRegular` the numeric weight and `fontSans` the family name. Fonts are supplied by the app. |
| `shadow.md` | `shadowMd.value(for: scheme)` gives color, alpha, offsets, blur and spread. |
| `duration.press`, `ease.standard` | `durationPress` is already in seconds. `easeStandard.animation(duration: TactTokens.durationPress)` creates the same timing curve as `animationPress`. Selection, transition and gesture have matching shortcuts. |

## Verification

From the repository root, run the following on a Mac with a Swift toolchain.

```sh
npm run tokens:check
npm test -w @tact-ui/tokens
swiftc -typecheck packages/tokens/generated/TactTokens.swift
```

Tests compare semantic colors, shadow fields, typography, dimensions, icon metrics, density, timing curves and durations against the manifest. Tests also compare the original names with web values. The generated file and the status example type-check with Apple Swift 6.1.2 on arm64 macOS. Device rendering, Dynamic Type and assistive technology still need native testing.

## Platform mapping

| Shared decision | SwiftUI behavior |
| --- | --- |
| Surface, ink, actions, feedback | Use `.color(for: scheme)` for each role. Test Increase Contrast independently. |
| Type | Map caption to `.caption`, label to `.subheadline`, body to `.body`, section to `.title3`, page title to `.title` and large metrics to `.largeTitle`. Use `.monospacedDigit()` for money. Start with the system font. If Sunghyun Sans is bundled later as a native font, scale it with `.custom(_:size:relativeTo:)`. |
| Dynamic Type | Treat token sizes as a reference. Scale glyphs and adjacent spacing with `@ScaledMetric(relativeTo:)`. Support multiline labels and switch horizontal groups to vertical at accessibility sizes. |
| Spacing and density | One logical unit maps to one point at baseline. Preserve native touch areas even in compact layouts. Use stack spacing, safe areas and system list margins. |
| Corner radius | Apply the token to a continuous rounded rectangle. Translate full rounding to `Capsule()`. |
| Elevation | Use a sheet or menu's native depth first. For custom raised elements tune the shadow's offset, opacity and blur on device. Shadow algorithms differ across renderers. |
| State | Derive pressed from `ButtonStyle.Configuration.isPressed`, disabled from `isEnabled`, selection from the model and focus from `FocusState`. Disable repeat submission during loading, expose progress, retain the action name and move focus to the first invalid field. |
| Motion | Pass the generated animation to `.animation(_:value:)`. Respect `accessibilityReduceMotion` and keep changed values readable without movement. |
| Accessibility | Preserve native traits, focus and keyboard shortcuts. Test VoiceOver order, Switch Control, contrast, right-to-left labels and large content. Give meaningful standalone icons a label and let an owning control name decorative glyphs. |

## Icons

The [official Swift guide](https://icons.kubai.design/docs/swift/) and the [0.35.2 package manifest](https://github.com/kubai087/kubai-icons-swift/blob/0.35.2/Package.swift) specify Swift tools 5.9 and minimum iOS 17, macOS 14, tvOS 17, watchOS 10 or visionOS 1. The Swift Package Manager URL is [kubai-icons-swift](https://github.com/kubai087/kubai-icons-swift) and the library product is `KubaiIcons`. Keep the provider in a future Swift adapter. Preserve the upstream MIT notice when distributing it.

| Role | Web entry | Native view and enum |
| --- | --- | --- |
| Standard controls | `kubai-icons-react/line` | `KubaiLineIcon(.plus, progress: 0)` uses `KubaiLineName` |
| Selection | `kubai-icons-react/duotone` | `KubaiDuotoneIcon(.calendar, progress: 0)` uses `KubaiDuotoneName` |
| Empty states | `kubai-icons-react` | `KubaiIcon(.folder, progress: 0)` uses `KubaiIconName` |

The [name enums](https://github.com/kubai087/kubai-icons-swift/blob/0.35.2/Sources/KubaiIcons/Names.swift) and [Line initializers](https://github.com/kubai087/kubai-icons-swift/blob/0.35.2/Sources/KubaiIcons/KubaiLineIcon.swift) were checked against this tag. Pass `progress: 0` to keep a glyph still. Use `isActive:` for meaningful state or `trigger:` for a one-shot event. Only Line takes a stroke width. Layered animation relies on JavaScriptCore and stays static on watchOS.

## One action across platforms

A primary web button such as `<Button loading={saving}><PlusIcon />Log reading</Button>` maps to a labeled SwiftUI button. A future primary `ButtonStyle` would use the action color pair, a capsule, a minimum 44-point hit area, a scaled medium-weight label and pressed feedback. The native control keeps responsibility for activation, accessibility and focus. This sketch uses the system prominent style until that style is tested.

```swift
import SwiftUI
import KubaiIcons

struct LogReading: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ScaledMetric(relativeTo: .body) private var glyphSize = TactTokens.iconControl
    let saving: Bool
    let save: () -> Void

    var body: some View {
        Button(action: save) {
            Label {
                Text(saving ? "Saving…" : "Log reading")
            } icon: {
                if saving && !reduceMotion {
                    ProgressView().accessibilityHidden(true)
                } else {
                    KubaiLineIcon(.plus, progress: 0, size: glyphSize,
                                  strokeWidth: TactTokens.iconStroke, color: .white)
                }
            }
            .frame(minHeight: 44)
        }
        .buttonStyle(.borderedProminent)
        .buttonBorderShape(.capsule)
        .disabled(saving)
        .accessibilityLabel("Log reading")
        .accessibilityValue(saving ? Text("Saving") : Text(""))
    }
}
```

Start the native work by validating one button and the reading goal at maximum Dynamic Type in light and dark mode, with VoiceOver and Reduce Motion. Check native text metrics, contrast, pressed feedback and focus restoration on device.
