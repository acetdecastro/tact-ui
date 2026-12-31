import SwiftUI
import TactTokens
import TactUI

struct InformationSample: View {
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var accepted = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space5) {
                TactMetric("Active teammates", value: accepted ? "2" : "1")
                TactCard {
                    Text("Design studio").font(.headline).accessibilityAddTraits(.isHeader)
                    ProgressView(value: accepted ? 2.0 : 1.0, total: 3) {
                        Text(accepted ? "2 of 3 seats filled" : "1 of 3 seats filled")
                    }
                }
                teammate("Maya Cruz", role: "Owner", active: true)
                Divider()
                teammate("Sofia Martínez", role: "Editor", active: accepted)
                TactButton(accepted ? "Undo acceptance" : "Accept invitation", variant: .secondary) {
                    accepted.toggle()
                }
            }
            .padding()
        }
    }

    private func teammate(_ name: String, role: String, active: Bool) -> some View {
        let layout = textSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading))
            : AnyLayout(HStackLayout(alignment: .top, spacing: TactTokens.space3))
        return layout {
            TactAvatar(name).accessibilityHidden(true)
            TactListRow(name, detail: role) {
                TactStatus(active ? "Active" : "Invited", tone: active ? .success : .warning)
            }
        }
    }
}
