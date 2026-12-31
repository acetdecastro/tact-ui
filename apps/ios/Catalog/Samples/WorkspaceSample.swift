import SwiftUI
import TactUI

struct WorkspaceSample: View {
    private enum Team: String, CaseIterable { case studio = "Studio", research = "Research" }
    private enum Role: String, CaseIterable { case viewer = "Viewer", editor = "Editor" }

    @State private var team = Team.studio
    @State private var roles: [Team: Role] = [.studio: .editor, .research: .viewer]

    private var role: Binding<Role> {
        Binding(get: { roles[team] ?? .viewer }, set: { roles[team] = $0 })
    }

    var body: some View {
        Form {
            Picker("Workspace", selection: $team) {
                ForEach(Team.allCases, id: \.self) { Text($0.rawValue).tag($0) }
            }
            Section("Members of \(team.rawValue)") {
                TactListRow("Maya Cruz", detail: "You") { TactStatus("Owner") }
                Picker("Sofia Martínez", selection: role) {
                    ForEach(Role.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                TactNotice(roles[team] == .editor
                    ? "Sofia can edit all projects in \(team.rawValue)."
                    : "Sofia can view projects in \(team.rawValue).", tone: .information)
            }
        }
    }
}
