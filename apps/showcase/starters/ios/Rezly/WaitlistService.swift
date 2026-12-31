import Foundation

/// An edit describes the host's intent. A shared list never accepts a replacement snapshot.
enum Edit {
    case add(Party)
    case move(Party)
    case clear

    func applying(to list: [Party]) -> [Party] {
        switch self {
        case .add(let party): list + [party]
        case .move(let party): list.map { item in
            var updated = item
            if item.id == party.id { updated.seated = !party.seated }
            return updated
        }
        case .clear: list.filter { !$0.seated }
        }
    }
}

struct WaitlistService {
    struct Session: Decodable {
        enum Role: String, Decodable { case host, viewer }
        let token: String
        let role: Role
    }

    struct Snapshot: Decodable {
        let version: Int
        let parties: [Party]
    }

    struct Write: Encodable {
        let version: Int
        let requestId = UUID().uuidString.lowercased()
        let action: String
        private var party: Party?
        private var id: String?
        private var seated: Bool?

        init(_ edit: Edit, version: Int) {
            self.version = version
            switch edit {
            case .add(let party):
                action = "add"
                self.party = party
            case .move(let party):
                action = "move"
                id = party.id.uuidString.lowercased()
                seated = !party.seated
            case .clear:
                action = "clear"
            }
        }
    }

    enum Failure: Error {
        case unauthorized, forbidden, rejected
        case conflict(Snapshot)
    }

    let address: String
    private let client = URLSession(configuration: .ephemeral)

    private func request(_ path: String, method: String, session: Session? = nil,
                         body: Data? = nil) async throws -> Data {
        guard let base = URL(string: address),
              base.scheme == "http", base.host == "127.0.0.1",
              base.user == nil, base.password == nil, base.query == nil, base.fragment == nil,
              ["", "/"].contains(base.path) else { throw URLError(.badURL) }
        var request = URLRequest(url: base.appending(path: path), timeoutInterval: 10)
        request.httpMethod = method
        request.httpBody = body
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let session { request.setValue("Bearer \(session.token)", forHTTPHeaderField: "Authorization") }
        let (data, response) = try await client.data(for: request)
        switch (response as? HTTPURLResponse)?.statusCode {
        case 200, 204: return data
        case 401: throw Failure.unauthorized
        case 403: throw Failure.forbidden
        case 409: throw Failure.conflict(try JSONDecoder().decode(Snapshot.self, from: data))
        case 400, 422: throw Failure.rejected
        default: throw URLError(.badServerResponse)
        }
    }

    func signIn(_ code: String) async throws -> Session {
        let data = try await request("api/session", method: "POST", body: JSONEncoder().encode(["code": code]))
        return try JSONDecoder().decode(Session.self, from: data)
    }

    func signOut(_ session: Session) async throws {
        _ = try await request("api/session", method: "DELETE", session: session)
    }

    func waitlist(_ session: Session, write: Write? = nil) async throws -> Snapshot {
        let data = try await request("api/waitlist", method: write == nil ? "GET" : "POST",
                                     session: session, body: write.map { try JSONEncoder().encode($0) })
        return try JSONDecoder().decode(Snapshot.self, from: data)
    }
}
