import Foundation
import Combine

struct Party: Identifiable, Codable {
    let id: UUID
    let name: String
    let size: Int
    var seated: Bool

    init(name: String, size: Int) {
        self.id = UUID()
        self.name = name
        self.size = size
        self.seated = false
    }
}

/// Decode once per launch. A damaged list stays untouched until it can be recovered.
@MainActor
final class WaitlistStore: ObservableObject {
    @Published private(set) var parties: [Party]?
    private let key: String

    init() {
        if let testID = ProcessInfo.processInfo.environment["REZLY_TEST_SESSION"] {
            key = "rezly.test." + testID
        } else {
            key = "rezly.waitlist.v1"
        }
        guard let saved = UserDefaults.standard.object(forKey: key) else {
            parties = []
            return
        }
        guard let data = saved as? Data,
              let list = try? JSONDecoder().decode([Party].self, from: data),
              Set(list.map(\.id)).count == list.count,
              list.allSatisfy({ (1...12).contains($0.size) && !$0.name.isEmpty }) else { return }
        parties = list
    }

    func save(_ list: [Party]) throws {
        let data = try JSONEncoder().encode(list)
        UserDefaults.standard.set(data, forKey: key)
        parties = list
    }
}
