import XCTest

@MainActor
final class SharedWaitlistTests: XCTestCase {
    func testSharedWaitlist() async throws {
        continueAfterFailure = false
        let env = ProcessInfo.processInfo.environment
        guard let address = env["REZLY_SERVER"] else {
            throw XCTSkip("Use npm run test:ios to start the isolated waitlist service.")
        }
        let host = try XCTUnwrap(env["REZLY_HOST_CODE"])
        let viewer = try XCTUnwrap(env["REZLY_VIEWER_CODE"])
        let app = XCUIApplication()
        app.launchEnvironment["REZLY_SERVER"] = address
        app.launch()

        let code = app.secureTextFields["queue.code"]
        func signIn(_ value: String) {
            XCTAssertTrue(code.waitForExistence(timeout: 6))
            code.tap()
            code.typeText(value)
            app.buttons["Sign in"].tap()
        }
        XCTAssertTrue(code.waitForExistence(timeout: 8))
        XCTAssertEqual(code.label, "Access code")
        XCTAssertFalse(app.buttons["Sign in"].isEnabled)
        try app.performAccessibilityAudit(for: [.contrast, .hitRegion, .sufficientElementDescription, .textClipped])
        signIn("wrong")
        XCTAssertTrue(app.staticTexts["Check the access code and try again."].waitForExistence(timeout: 4))
        signIn(host)
        let add = app.buttons["Add party"]
        XCTAssertTrue(add.waitForExistence(timeout: 6))
        add.tap()
        let name = app.textFields["queue.guest"]
        XCTAssertTrue(name.waitForExistence(timeout: 4))
        name.tap()
        name.typeText("Sam")

        // Commit a competing edit while this phone has a draft based on the old version.
        try await addFromAnotherClient(address, code: host)
        let join = app.buttons["Join waitlist"]
        join.tap()
        let stale = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "The waitlist changed."))
        XCTAssertTrue(stale.firstMatch.waitForExistence(timeout: 5))
        XCTAssertEqual(name.value as? String, "Sam")
        join.tap()
        let seat = app.buttons["Seat Sam"]
        XCTAssertTrue(seat.waitForExistence(timeout: 6))
        XCTAssertTrue(app.buttons["Seat Lee"].exists)
        seat.tap()
        app.buttons["Seated"].tap()
        XCTAssertTrue(app.buttons["Return Sam"].waitForExistence(timeout: 4))
        app.buttons["Sign out"].tap()

        signIn(viewer)
        XCTAssertTrue(app.buttons["Refresh"].waitForExistence(timeout: 6))
        XCTAssertFalse(add.exists)
        XCTAssertFalse(app.buttons["Seat Lee"].exists)
        app.buttons["Refresh"].tap()
        app.buttons["Seated"].tap()
        XCTAssertTrue(app.staticTexts["Sam"].waitForExistence(timeout: 4))
        XCTAssertFalse(app.buttons["Return Sam"].exists)
        XCTAssertFalse(app.buttons["Clear seated parties"].exists)
        app.terminate()
        app.launch()
        XCTAssertTrue(code.waitForExistence(timeout: 6))
    }

    private func addFromAnotherClient(_ address: String, code: String) async throws {
        let base = try XCTUnwrap(URL(string: address))
        func post(_ path: String, _ input: [String: Any], token: String? = nil) async throws -> [String: Any] {
            var request = URLRequest(url: base.appending(path: path))
            request.httpMethod = "POST"
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            if let token { request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
            request.httpBody = try JSONSerialization.data(withJSONObject: input)
            let (data, response) = try await URLSession.shared.data(for: request)
            XCTAssertEqual((response as? HTTPURLResponse)?.statusCode, 200)
            return try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
        }
        let result = try await post("api/session", ["code": code])
        let token = try XCTUnwrap(result["token"] as? String)
        _ = try await post("api/waitlist", [
            "action": "add", "version": 0, "requestId": UUID().uuidString,
            "party": ["id": UUID().uuidString, "name": "Lee", "size": 3, "seated": false]
        ], token: token)
    }
}
