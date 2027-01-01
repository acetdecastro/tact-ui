# SwiftUI components and iPhone catalog

## Install

Use Swift 6 and target iOS 16 or later. With Node.js 24, npm 11 and Git available, run this command at the root of your iOS project. npx fetches the versioned installer directly from GitHub.

If you are upgrading, [back up the existing agent skill](../MIGRATION.md#moving-from-2100-to-2101) and retain the previous package directory for rollback.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
```

Omit `--skill` for the library alone. In Xcode, add `Vendor/TactUI-2.10.1` as a local package. Link `TactUI` for controls and `TactTokens` if you use tokens directly. Commit the package with its license and notice. The installer leaves Xcode project settings intact.

If the app already uses tact-ui, install just the agent skill.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 skill install
```

Both commands install the skill in `.agents/skills/tact-ui/`. Start a new session and try “Use $tact-ui to build a SwiftUI profile form with validation.” See the [CLI guide](cli.md) for global installation and offline search.

### Swift Package Manager

From the project root on macOS, verify the installed package. Keep the generated `Vendor/TactUI-2.10.1/.build/` directory out of source control.

```sh
swift test --package-path Vendor/TactUI-2.10.1
```

For an app with `Package.swift` at the project root, add the path dependency and the products your target uses.

```swift
// Package dependencies
.package(name: "TactUI", path: "Vendor/TactUI-2.10.1")

// Target dependencies
.product(name: "TactUI", package: "TactUI"),
.product(name: "TactTokens", package: "TactUI")
```

You can also [install from a ZIP](distribution.md#install-swiftui) or add a local tact-ui checkout containing [Package.swift](../Package.swift) in Xcode. Import each module you use. If you previously copied [TactTokens.swift](../packages/tokens/generated/TactTokens.swift) into your app, remove the copy when adopting the package to avoid duplicate definitions.

For a complete app, download `Rezly-2.10.1.zip` from the [release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1). Open `ios/Rezly.xcodeproj` and run it on the iPhone simulator. The default list stays on the device. Follow the [shared waitlist walkthrough](../apps/showcase/starters/README.md#share-a-list-with-the-iphone-simulator) to try a stale edit or recover a draft after a session expires.

The token module exposes every semantic role and scale in the [resolved manifest](../packages/tokens/generated/manifest.json). The source palette stays private to the generator. Apps can use the scalar values without SwiftUI. Apple builds with SwiftUI also get color resolution and animations.

## Explore the iPhone catalog

Open [TactCatalog.xcodeproj](../apps/ios/TactCatalog.xcodeproj) in Xcode, select **TactCatalog** and run on an iPhone simulator. Search the Catalog tab by task or API name. In Settings, choose the appearance and product preset independently. To try a component in your own app, open its example and choose **Swift** then **Copy**. The app bundles the same [Swift files](../apps/ios/Catalog/Samples/) it compiles. Paste the file into an iOS 16 or newer target linked to TactUI and TactTokens. Put the view inside your NavigationStack to enable its toolbar and search field.

## Native examples

Search for **Folio**, **Ledger** or **Relay** to open [Product previews](../apps/ios/Catalog/Samples/ProductSample.swift). Drag the bookmark or adjust it with VoiceOver, apply the unpaid invoice filter and complete a task. Each preview keeps its own changes while you switch products. At accessibility text sizes the product picker becomes a menu. Choose **Swift → Copy** for the complete example. To read the same source from the installed project skill, run the following command.

```sh
node .agents/skills/tact-ui/scripts/catalog.mjs show ProductSample
```

| Open | Try | Reuse |
| --- | --- | --- |
| [Actions](../apps/ios/Catalog/Samples/ActionsSample.swift) | Add a seat, clear the selection and save. Try saving twice while the first save runs. | TactButton, TactIconButton, TactButtonStyle, TactActionBar |
| [Forms](../apps/ios/Catalog/Samples/FormsSample.swift) | Submit a blank name, correct the field and set the summary frequency. | TactField around TextField, native Picker and Toggle |
| [Feedback](../apps/ios/Catalog/Samples/FeedbackSample.swift) | Recover from an offline state and show the full inbox. | TactNotice, TactToast, TactSkeleton, TactEmptyState |
| [Information](../apps/ios/Catalog/Samples/InformationSample.swift) | Accept an invitation to update the metric, progress and membership. | TactMetric, TactCard, TactAvatar, TactListRow, TactStatus, TactTone |
| [Data](../apps/ios/Catalog/Samples/DataSample.swift) | Search by weekday, combine the query with a reading goal and reset empty results. | TactSparkline, TactTrend, Swift Charts, exact values in a List |
| [Overlays](../apps/ios/Catalog/Samples/OverlaysSample.swift) | Edit a project in a sheet, long-press its name for shortcuts, cancel removal or undo it. | Native sheet, contextMenu and confirmationDialog |
| [Settings](../apps/ios/Catalog/Samples/SettingsSample.swift) | Switch themes, check a row and a button, then restore defaults. | TactTokens.ProductTheme, Form, Picker and a [two-tab shell](../apps/ios/Catalog/CatalogView.swift) |

The product examples keep their state in the host app. [Sign in](../apps/ios/Catalog/Samples/OnboardingSample.swift) uses a sample code, [Workspaces](../apps/ios/Catalog/Samples/WorkspaceSample.swift) scopes role changes to the selected team and [Subscription](../apps/ios/Catalog/Samples/BillingSample.swift) previews a plan change without charging anyone. [Attachments](../apps/ios/Catalog/Samples/AttachmentsSample.swift) reads the selected file name only. Connect your own identity provider, permissions, billing and upload services before using these flows in a product.

Open [Examples.swift](../apps/swift-examples/Examples.swift) in Xcode for the light and dark previews. Log reading time in Folio, toggle a payment in Ledger, or edit a deadline and complete a task in Relay. These views keep their own sample data. The previews include an accessibility text size.

## Actions and feedback

Use `TactButton("Save", loading: saving, action: save)` for a named action. Bind loading to the lifetime of the operation. The button keeps its width, height and spoken name while disabled. Use `TactIconButton("Add guest", icon: .plus)` for a compact button. Both accept `.primary`, `.secondary`, `.destructive` and `.ghost` variants. A native Button with `role: .destructive` keeps its destructive treatment under TactButtonStyle. Each button preserves a minimum 44-point target.

Give TactField one native control. Keep focus, validation and submission in the caller. Pass `error: nil` for a valid input. An error replaces the hint below the input and becomes high-priority accessibility content on the control. This preserves the field's name and value and makes the error available even when spoken hints are off. Keep the draft intact and move keyboard and VoiceOver focus to the first invalid field as in [Forms](../apps/ios/Catalog/Samples/FormsSample.swift).

Choose a TactTone of `.neutral`, `.information`, `.success`, `.warning` or `.error`. Use a persistent TactNotice for an error with a retry action. For brief confirmations, attach `.tactToast($toast)` to a scrollable screen and assign a fresh TactToast on success. The latest confirmation replaces any previous one and clears after four seconds. With VoiceOver enabled it stays until dismissed and announces its message on iOS. Set the binding to nil to clear it explicitly. Keep important actions available outside the toast.

TactAvatar accepts a name and an optional SwiftUI Image. The fallback takes the first character from each of the first two words. Hide the avatar from accessibility when an adjacent label already identifies the person. Supply formatted strings to TactMetric and TactStatus so the host can use its locale and terminology.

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

Tests cover generated roles, theme selection, foreground contrast in both appearances, initials, toast identities, touch targets, loading layout and row wrapping. The iOS test also checks the row at maximum Dynamic Type. Use the catalog to review the actual appearance and interaction on a device with VoiceOver, Switch Control and Reduce Motion.

## Product presets

Apply `.tactProductTheme(.rezlyV1)` to the app shell. Other options are `.folioV1`, `.ledgerV1`, `.relayV1` and `.standard`. The modifier sets the tint, native type design and corners. TactListRow takes its vertical spacing from the preset. TactButtonStyle reads its primary color pair and press duration, with Reduce Motion taking precedence. Custom controls can read `@Environment(\.tactProductTheme) private var product`. Use `.tactCorners` on a descendant to override its radius independently.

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

The [upstream Swift package](https://github.com/kubai087/kubai-icons-swift/blob/0.35.2/Package.swift) requires newer deployment targets. To support all tact-ui platforms, `npm run icons:swift` extracts the four paths from the rendered React adapter. It also generates two template images for the native catalog tabs, which require image assets. Commit the generated Swift source and [catalog assets](../apps/ios/Catalog/TabIcons.xcassets/) and preserve the [Kubai notices](../packages/swift/NOTICE.md). SwiftPM builds need no Node installation. The web typecheck detects stale paths and assets.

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

In the catalog the native switch keeps the light information blue track in both appearances. Its system thumb stays white, so the pale primary fill in dark appearance would obscure the switch position.
