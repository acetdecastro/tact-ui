import SwiftUI
import TactTokens
import TactUI

/// The app applies .tactProductTheme(product) and .preferredColorScheme(appearance)
/// above its TabView. Preview the same choices here.
struct SettingsSample: View {
    @Binding var product: TactTokens.ProductTheme
    @Binding var appearance: ColorScheme?

    var body: some View {
        Form {
            Section("Display") {
                Picker("Appearance", selection: $appearance) {
                    Text("System").tag(nil as ColorScheme?)
                    Text("Light").tag(ColorScheme?.some(.light))
                    Text("Dark").tag(ColorScheme?.some(.dark))
                }
                Picker("Product", selection: $product) {
                    ForEach(TactTokens.ProductTheme.allCases, id: \.self) { theme in
                        Text(theme.rawValue.replacingOccurrences(of: "-", with: " ").capitalized)
                            .tag(theme)
                    }
                }
                .accessibilityIdentifier("catalog.theme")
            }
            Section("Preview") {
                TactListRow("New project", detail: "Team workspace") {
                    TactStatus("Draft")
                }
                TactButton("Restore defaults") {
                    product = .standard
                    appearance = nil
                }
            }
            .tactProductTheme(product)
        }
        .preferredColorScheme(appearance)
    }
}
