# Use TactUI locally

If you already have this package, use it directly. To install a new copy with the agent skill in another app, run the following command in that app’s root with Node 24, npm 11 and Git.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
```

The installer writes `Vendor/TactUI-2.10.1/`. Omit `--skill` for the library alone. See the [SwiftUI guide](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/docs/swiftui.md#install) for package references and examples.

Keep this directory intact, including LICENSE and NOTICE.md. Add the directory as a local package in Xcode and link TactUI. Also link TactTokens to use the generated values directly. From another Swift package, reference this directory by path and add the TactUI product to your target. Requires Swift 6.0 and iOS 16 or macOS 13. Run `swift test` from this folder on a Mac.

```swift
import SwiftUI
import TactUI

struct Counter: View {
    @State private var total = 0
    var body: some View {
        TactCard {
            TactMetric("Sessions", value: String(total))
            TactButton("Log session") { total += 1 }
        }
        .tactProductTheme(.folioV1)
    }
}
```

Read VERSION for the installed version. Keep each extracted release in its own versioned folder. To upgrade, change the local package reference to the new directory, build and run the app's tests. Point back to the previous directory to roll back.
