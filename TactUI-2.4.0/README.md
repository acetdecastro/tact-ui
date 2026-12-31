# Use TactUI locally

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
