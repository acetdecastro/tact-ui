# SwiftUI portability

With Swift 6, add the checkout containing [Package.swift](../Package.swift) as a local package in Xcode. Select the TactTokens product for shared values and TactUI for SwiftUI controls. The web installer is separate. For another Swift package, use a local dependency and add the products to your target.

```swift
// Package dependencies
.package(path: "../tact-ui")

// Target dependencies
.product(name: "TactTokens", package: "tact-ui"),
.product(name: "TactUI", package: "tact-ui")
```

Import each module you use. The token target builds directly from [TactTokens.swift](../packages/tokens/generated/TactTokens.swift). Existing apps that copy this file can continue using it. Remove the copy when adopting the package to avoid duplicate definitions.

Open [Examples.swift](../apps/swift-examples/Examples.swift) in Xcode for the light and dark previews. Log reading time in Folio, toggle a payment in Ledger, or edit a deadline and complete a task in Relay. These views keep their own sample data. The previews include an accessibility text size.

The file exposes every semantic role and scale in the [resolved manifest](../packages/tokens/generated/manifest.json). The source palette stays private to the generator. Apps can use the scalar values without SwiftUI. Apple builds with SwiftUI also get color resolution and animations.

## Shared workspace patterns

The TactUI product also includes TactSparkline, TactTrend and TactActionBar. The Folio example renders reading minutes with a spoken series and signed change. Relay uses a native TextField, Toggle and DatePicker and adapts action placement with ViewThatFits. Platform coverage is listed in the [workspace release guide](workspace.md).

## A status label

Read the environment in the view so changing appearance updates the background and foreground together. Keep a readable label in both states. Respect Reduce Motion by passing `nil` for the animation.

```swift
import SwiftUI
import TactTokens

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
swiftc -swift-version 6 -typecheck packages/tokens/generated/TactTokens.swift
swift build --target TactExamples
swift test
```

Tests compare semantic colors, shadow fields, typography, dimensions, icon metrics, density, timing curves and durations against the manifest. Tests also compare the original names with web values. The generated file and the status example type-check with Apple Swift 6.1.2 on arm64 macOS. Device rendering, Dynamic Type and assistive technology still need native testing.

## Corner presets

Set `.tactCorners(.soft)` on a parent view to style its descendants. Choose `.sharp`, `.crisp`, `.round` (default) or `.soft`. A nested modifier can override the parent. `TactButtonStyle` reads the control radius and `TactCard` reads the surface radius. Custom views can read `@Environment(\.tactCorners) private var corners` and use `corners.item` or `corners.overlay`. The token generator supplies all six roles from the same source as CSS.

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

Use `TactIcon` inside a labeled control. Its static Kubai Line paths inherit the foreground color, scale with Dynamic Type and stay hidden from VoiceOver. The reading, invoice and project examples use `.plus` and `.check`. Trends use `.arrowUp` and `.arrowDown` alongside a signed value.

```swift
Button { minutes += 5 } label: {
    Label { Text("Log 5 minutes") } icon: { TactIcon(.plus) }
}
.buttonStyle(TactButtonStyle())
```

The [upstream Swift package](https://github.com/kubai087/kubai-icons-swift/blob/0.35.2/Package.swift) requires newer deployment targets. To support all tact-ui platforms, `npm run icons:swift` extracts the four paths from the rendered React adapter. Commit the generated Swift source and preserve the [Kubai notices](../packages/swift/NOTICE.md). SwiftPM builds need no Node installation. The web typecheck detects stale paths.

## A task and its action

Use the outlined card for one subject. The primary button now uses a continuous rounded rectangle with the control radius (Round defaults to `TactTokens.radiusMd`) for both the surface and hit shape. It replaces the original primary capsule. A thin border and upper highlight define the light appearance. In dark mode the lower inside edge shades the light fill. Pressing removes the contact shadow, and disabled buttons stay flat. Reduce Motion skips scaling and animation while preserving immediate press feedback.

```swift
import SwiftUI
import TactUI

struct TaskSummary: View {
    @State private var done = false

    var body: some View {
        TactCard {
            Text("Review launch copy").font(.headline)
            Button(done ? "Reopen task" : "Complete task") { done.toggle() }
                .buttonStyle(TactButtonStyle())
        }
    }
}
```

Verify the native layout on a device at maximum Dynamic Type with VoiceOver and Reduce Motion. Check contrast, pressed feedback and focus restoration in both appearances.
