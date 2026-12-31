import XCTest

final class CatalogTests: XCTestCase {
    @MainActor
    private func open(_ sample: String) -> XCUIApplication {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let link = app.buttons["catalog.\(sample)"]
        XCTAssertTrue(link.waitForExistence(timeout: 8))
        link.tap()
        return app
    }

    @MainActor
    func testActionsAndSource() throws {
        let app = open("actions")
        let add = app.buttons["actions.add"]
        XCTAssertEqual(add.label, "Add one seat")
        add.tap()
        let save = app.buttons["actions.save"]
        save.tap()
        XCTAssertTrue(app.staticTexts["Booking saved"].waitForExistence(timeout: 5))
        XCTAssertFalse(save.isEnabled)
        app.buttons["catalog.source"].tap()
        let copy = app.buttons["catalog.copy"]
        XCTAssertTrue(copy.waitForExistence(timeout: 3))
        copy.tap()
        XCTAssertTrue(app.staticTexts["Swift source copied"].waitForExistence(timeout: 3))
        app.buttons["Done"].tap()
        app.terminate()
        app.launch()
        XCTAssertTrue(app.buttons["catalog.actions"].waitForExistence(timeout: 8))
        XCTAssertFalse(app.staticTexts["catalog.hint"].exists)
    }

    @MainActor
    func testSearchRecovery() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let search = app.searchFields.firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 8))
        search.tap()
        search.typeText("zzz")
        XCTAssertTrue(app.staticTexts["No examples found"].waitForExistence(timeout: 3))
        app.buttons["Clear search"].tap()
        XCTAssertTrue(app.buttons["catalog.actions"].waitForExistence(timeout: 3))
    }

    @MainActor
    func testProfileErrorsAndRecovery() {
        let app = open("forms")
        app.buttons["forms.submit"].tap()
        XCTAssertTrue(app.staticTexts["Enter your display name."].waitForExistence(timeout: 3))
        let name = app.textFields["forms.name"]
        XCTAssertEqual(name.label, "Display name")
        name.tap()
        name.typeText("Morgan\n")
        XCTAssertTrue(app.staticTexts["Profile updated for Morgan"].waitForExistence(timeout: 4))
    }

    @MainActor
    func testOfflineAndAccessibility() throws {
        let app = open("feedback")
        if #available(iOS 17, *) {
            try app.performAccessibilityAudit(for: [.contrast, .hitRegion, .sufficientElementDescription, .textClipped])
        }
        app.buttons["feedback.retry"].tap()
        XCTAssertTrue(app.staticTexts["All caught up"].waitForExistence(timeout: 5))
        app.buttons["Show all messages"].tap()
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'Studio team'")).firstMatch.exists)
    }

    @MainActor
    func testSheetAndConfirmation() {
        let app = open("overlays")
        app.buttons["overlays.edit"].tap()
        app.buttons["Cancel"].tap()
        app.buttons["overlays.delete"].tap()
        app.buttons["Remove"].tap()
        XCTAssertTrue(app.buttons["Undo removal"].waitForExistence(timeout: 3))
        app.buttons["Undo removal"].tap()
        XCTAssertTrue(app.buttons["overlays.edit"].exists)
    }
}
