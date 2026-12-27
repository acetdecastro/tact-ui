# SwiftUI portability

[The fixture](../packages/tokens/generated/TactTokens.swift) is a small Swift adapter for the [same resolved values](../packages/tokens/generated/manifest.json) that drive the web theme. It includes a light and dark ink pair, spacing, corner radius, body size and weight, and a control icon size and stroke. It needs CoreGraphics and has no third-party dependencies.

From the repository root, run the following on a Mac with a Swift toolchain.

```sh
npm run tokens:check
npm test -w @tact-ui/tokens
swiftc -typecheck packages/tokens/generated/TactTokens.swift
```

The parity test compares each Swift constant with its manifest value and the generated CSS, including the rem conversion and both appearances. The fixture passed `swiftc -typecheck` with Apple Swift 6.1.2 on arm64 macOS. No native app or SwiftUI component package was built. The example below is a design proposal. Its rendering and assistive technology behavior still need device verification.

## Platform mapping

| Shared decision | SwiftUI behavior |
| --- | --- |
| Surface, ink, actions, feedback | Read the semantic pair for the current color scheme or use an adaptive color asset. Split each packed `0xRRGGBB` value into sRGB channels, dividing each byte by 255. Test Increase Contrast independently. |
| Type | Map caption to `.caption`, label to `.subheadline`, body to `.body`, section to `.title3`, page title to `.title` and large metrics to `.largeTitle`. Use `.monospacedDigit()` for money. Start with the system font. If Sunghyun Sans is bundled later as a native font, scale it with `.custom(_:size:relativeTo:)`. |
| Dynamic Type | Treat token sizes as a reference. Scale glyphs and adjacent spacing with `@ScaledMetric(relativeTo:)`. Support multiline labels and switch horizontal groups to vertical at accessibility sizes. |
| Spacing and density | One logical unit maps to one point at baseline. Preserve native touch areas even in compact layouts. Use stack spacing, safe areas and system list margins. |
| Corner radius | Apply the token to a continuous rounded rectangle. Translate full rounding to `Capsule()`. |
| Elevation | Use a sheet or menu's native depth first. For custom raised elements tune the shadow's offset, opacity and blur on device. Shadow algorithms differ across renderers. |
| State | Derive pressed from `ButtonStyle.Configuration.isPressed`, disabled from `isEnabled`, selection from the model and focus from `FocusState`. Disable repeat submission during loading, expose progress, retain the action name and move focus to the first invalid field. |
| Motion | Convert milliseconds to seconds. Use the four easing coordinates for `Animation.timingCurve`. Respect `accessibilityReduceMotion` and keep changed values readable without movement. |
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

Start the native work by validating one button and the reading goal at maximum Dynamic Type in light and dark mode, with VoiceOver and Reduce Motion. Check native text metrics, contrast, pressed feedback and focus restoration before generating more Swift roles.
