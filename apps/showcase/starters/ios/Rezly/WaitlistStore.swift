import Foundation
import Combine

struct Party: Identifiable, Codable {
    let id: UUID
    let name: String
    let size: Int
    var seated: Bool

    init(id: UUID = UUID(), name: String, size: Int) {
        self.id = id
        self.name = name
        self.size = size
        self.seated = false
    }
}

@MainActor
final class WaitlistStore: ObservableObject {
    enum Activity: Equatable { case session, refresh, add, move(UUID), clear }

    @Published private(set) var parties: [Party]?
    @Published private(set) var activity: Activity?
    @Published private(set) var error: String?
    @Published private var session: WaitlistService.Session?
    private let key: String
    private let service: WaitlistService?
    private(set) var version = 0
    private var pendingAdd: WaitlistService.Write?

    var busy: Bool { activity != nil }
    var shared: Bool { service != nil }
    var needsSignIn: Bool { shared && session == nil }
    var canEdit: Bool { parties != nil && (!shared || session?.role == .host) }
    var retryingAdd: Bool { pendingAdd != nil }

    init() {
        let env = ProcessInfo.processInfo.environment
        key = env["REZLY_TEST_SESSION"].map { "rezly.test." + $0 } ?? "rezly.waitlist.v1"
        service = env["REZLY_SERVER"].map { WaitlistService(address: $0) }
        // Shared sessions never read or overwrite the on-device list.
        guard service == nil else { return }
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

    func signIn(_ code: String) async {
        guard let service, !busy else { return }
        activity = .session
        defer { activity = nil }
        do {
            let session = try await service.signIn(code)
            let latest = try await service.waitlist(session)
            self.session = session
            apply(latest)
            error = nil
        } catch WaitlistService.Failure.unauthorized {
            self.error = "Check the access code and try again."
        } catch {
            self.error = "Could not open the shared waitlist. Check the service and try again."
        }
    }

    func signOut() async {
        guard let session, !busy else { return }
        activity = .session
        self.session = nil
        parties = nil
        pendingAdd = nil
        error = nil
        defer { activity = nil }
        do {
            try await service?.signOut(session)
        } catch WaitlistService.Failure.unauthorized {
            // The session has already expired.
        } catch {
            self.error = "Signed out here. The service could not confirm sign out."
        }
    }

    private func apply(_ snapshot: WaitlistService.Snapshot) {
        parties = snapshot.parties
        version = snapshot.version
    }

    func cancelAdd() {
        if !needsSignIn {
            error = pendingAdd == nil ? nil : "Refresh to check whether the last party joined."
        }
        pendingAdd = nil
    }

    /// A missing reply can mean the guest was already added. Replay the same request
    /// until the service gives a definitive answer, even after signing back in.
    func sync(_ edit: Edit? = nil) async -> Bool {
        guard !busy, let parties, edit == nil || canEdit else { return false }
        switch edit {
        case .add: activity = .add
        case .move(let party): activity = .move(party.id)
        case .clear: activity = .clear
        case nil: activity = .refresh
        }
        defer { activity = nil }
        error = nil
        guard let service else {
            guard let edit else { return false }
            let list = edit.applying(to: parties)
            do {
                UserDefaults.standard.set(try JSONEncoder().encode(list), forKey: key)
                version += 1
                self.parties = list
                return true
            } catch {
                self.error = "Could not save the waitlist. Try again."
                return false
            }
        }
        guard let session else { return false }
        let write = edit.map { edit in
            if case .add = edit, let pendingAdd { return pendingAdd }
            return WaitlistService.Write(edit, version: version)
        }
        do {
            apply(try await service.waitlist(session, write: write))
            pendingAdd = nil
            return true
        } catch WaitlistService.Failure.conflict(let latest) {
            apply(latest)
            pendingAdd = nil
            self.error = activity == .add
                ? "The waitlist changed. Check your details and join again."
                : "The waitlist changed. Review the latest list before trying again."
        } catch WaitlistService.Failure.unauthorized, WaitlistService.Failure.forbidden {
            self.session = nil
            self.parties = nil
            self.error = "Access ended. Sign in again to continue."
        } catch WaitlistService.Failure.rejected {
            pendingAdd = nil
            self.error = "Could not save this change. Check the details and try again."
        } catch {
            if case .add = edit { pendingAdd = write }
            self.error = pendingAdd != nil
                ? "Could not confirm this party. Retry to check without adding twice."
                : "Could not confirm the latest list. Check your connection and refresh."
        }
        return false
    }
}
