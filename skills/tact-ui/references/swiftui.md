# SwiftUI

The Swift 6 package supports iOS 16 and macOS 13 or newer. Add the CLI's `Vendor/TactUI-<version>` directory as a local package in Xcode. Link `TactUI` for controls and `TactTokens` for direct token access. Keep the license and notice with the package. Avoid duplicate definitions from an older copied token file.

Check `VERSION` and the public declarations under `Sources/TactUI` and `Sources/TactTokens` in the installed package. Use native `NavigationStack`, `sheet`, `confirmationDialog`, `Picker` and `Toggle` where appropriate.

## iPhone product patterns

Look up `ProductSample` in the offline catalog. Folio gives a draggable bookmark an adjustable `Slider` through `accessibilityRepresentation`. Ledger stages invoice filters in a sheet until Apply. Relay pairs a task completion with visible progress and a haptic. In a live app, wait for a successful save before confirming it. Honor Reduce Motion and let controls reflow at accessibility text sizes. This example imports UIKit, so adapt the haptic for other platforms.

## Edit a name

Give `TactField` one native control. The caller owns focus and validation. An error replaces the hint and becomes high-priority accessibility content. Restore editing focus and VoiceOver focus on failed validation. Check the spoken result on a device.

```swift
import SwiftUI
import TactUI
import TactTokens

struct NameEditor: View {
    let save: (String) -> Void
    @State private var name = ""
    @State private var attempted = false
    @FocusState private var focused: Bool
    @AccessibilityFocusState(for: .voiceOver) private var nameFocused: Bool

    private var trimmed: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        VStack(alignment: .leading, spacing: TactTokens.space4) {
            TactField("Display name", error: attempted && trimmed.isEmpty ? "Enter a display name." : nil) {
                TextField("Full name", text: $name)
                    .focused($focused)
                    .accessibilityFocused($nameFocused)
                    .onSubmit(submit)
            }
            TactButton("Save name", action: submit)
        }
    }

    private func submit() {
        attempted = true
        guard !trimmed.isEmpty else {
            focused = true
            nameFocused = true
            return
        }
        focused = false
        save(trimmed)
    }
}
```

For an asynchronous save, guard repeat submissions from both the keyboard and button and bind `TactButton`'s `loading` to the operation. Use `TactNotice` for a persistent retry or `.tactToast($toast)` with a fresh `TactToast` on success.

Apply `.tactProductTheme` at the shell and override `.tactCorners` only where needed. Resolve semantic roles such as `TactTokens.colorTextPrimary.color(for: scheme)` using the current color scheme. Preserve 44-point touch targets, test maximum Dynamic Type and check VoiceOver focus and announcements separately from automated audits.

The catalog deliberately uses the light information blue for the native switch track in both appearances. This keeps its white thumb visible. Limit this exception to switches with that thumb treatment.
