import XCTest

final class WaitlistTests: XCTestCase {
    @MainActor
    func testWaitlistAcrossLaunches() throws {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["REZLY_TEST_SESSION"] = UUID().uuidString
        app.launch()
        let guest = "Morgan"
        let add = app.buttons["queue.add"]
        XCTAssertTrue(add.waitForExistence(timeout: 8))
        XCTAssertEqual(add.label, "Add party")
        if #available(iOS 17, *) {
            try app.performAccessibilityAudit(for: [.contrast, .hitRegion, .sufficientElementDescription, .textClipped])
        }
        let firstParty = app.buttons["queue.firstParty"]
        XCTAssertEqual(firstParty.label, "Add a party")
        XCTAssertFalse(app.searchFields.firstMatch.exists)
        firstParty.tap()
        let save = app.buttons["Join waitlist"]
        XCTAssertFalse(save.isEnabled)
        let name = app.textFields["queue.guest"]
        name.tap()
        name.typeText(guest)
        save.tap()
        XCTAssertTrue(app.buttons["Seat \(guest)"].waitForExistence(timeout: 4))
        XCTAssertFalse(firstParty.exists)
        app.terminate()
        app.launch()
        let seat = app.buttons["Seat \(guest)"]
        XCTAssertTrue(seat.waitForExistence(timeout: 5))
        seat.tap()
        XCTAssertTrue(firstParty.waitForExistence(timeout: 4))
        app.buttons["Seated"].tap()
        app.buttons["Return \(guest)"].tap()
        app.buttons["Waiting"].tap()
        add.tap()
        name.tap()
        name.typeText("Sam")
        save.tap()
        seat.tap()
        app.buttons["Seated"].tap()
        app.buttons["Clear seated parties"].tap()
        app.buttons["Clear seated"].tap()
        XCTAssertTrue(app.staticTexts["No parties seated"].waitForExistence(timeout: 4))
        app.buttons["Show waiting"].tap()
        XCTAssertTrue(app.buttons["Seat Sam"].waitForExistence(timeout: 4))
        let search = app.searchFields.firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 4))
        search.tap()
        search.typeText("zzz")
        XCTAssertTrue(app.staticTexts["No matching guests"].waitForExistence(timeout: 4))
        app.buttons["Clear search"].tap()
        XCTAssertTrue(app.buttons["Seat Sam"].waitForExistence(timeout: 4))
    }
}
