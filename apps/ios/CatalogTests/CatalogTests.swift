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
    func testProductPreviewsKeepSeparateState() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let search = app.searchFields.firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 8))
        search.tap()
        search.typeText("Folio")
        app.buttons["catalog.product"].tap()
        let bookmark = app.sliders["product.bookmark"]
        XCTAssertTrue(bookmark.waitForExistence(timeout: 4))
        capture("Folio")
        let initial = bookmark.value as? String
        let start = bookmark.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.5))
        let end = bookmark.coordinate(withNormalizedOffset: CGVector(dx: 0.4, dy: 0.5))
        start.press(forDuration: 0.1, thenDragTo: end)
        let adjusted = bookmark.value as? String
        XCTAssertNotEqual(adjusted, initial)

        app.buttons["Ledger"].tap()
        app.buttons["Filters"].tap()
        let unpaid = app.switches["Unpaid only"].firstMatch
        // A Form exposes the entire row as a switch. Tap the control on its trailing side.
        unpaid.coordinate(withNormalizedOffset: CGVector(dx: 0.92, dy: 0.5)).tap()
        XCTAssertEqual(unpaid.value as? String, "1")
        app.buttons["Apply"].tap()
        XCTAssertTrue(app.buttons["Filters (1)"].waitForExistence(timeout: 3))
        XCTAssertFalse(app.staticTexts["Forma Studio"].exists)
        XCTAssertTrue(app.staticTexts["Isla Coffee"].exists)
        capture("Ledger")

        app.buttons["Relay"].tap()
        XCTAssertTrue(app.buttons["Complete task"].waitForExistence(timeout: 3))
        capture("Relay")
        app.buttons["Complete task"].tap()
        XCTAssertTrue(app.buttons["Reopen task"].waitForExistence(timeout: 3))
        app.buttons["Folio"].tap()
        XCTAssertTrue(bookmark.waitForExistence(timeout: 3))
        XCTAssertEqual(bookmark.value as? String, adjusted)
        app.buttons["Reset preview"].tap()
        XCTAssertEqual(bookmark.value as? String, initial)
    }

    @MainActor
    private func capture(_ product: String) {
        let image = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        image.name = product
        image.lifetime = .keepAlways
        add(image)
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
    func testProfileErrorsAndRecovery() throws {
        let app = open("forms")
        let name = app.textFields["forms.name"]
        XCTAssertTrue(name.wait(for: \.isHittable, toEqual: true, timeout: 5))
        // Audit the app controls before iOS adds its own prediction buttons to the keyboard.
        if #available(iOS 17, *) {
            try app.performAccessibilityAudit(for: [.sufficientElementDescription, .textClipped])
        }
        app.buttons["forms.submit"].tap()
        let error = app.staticTexts["Enter your display name."]
        XCTAssertTrue(error.waitForExistence(timeout: 3))
        XCTAssertEqual(name.label, "Display name")
        XCTAssertEqual(error.label, "Enter your display name.")
        if #available(iOS 17, *) {
            try app.performAccessibilityAudit(for: [.textClipped])
        }
        // Typing without a tap verifies that validation restored input focus.
        name.typeText("Morgan\n")
        XCTAssertTrue(app.staticTexts["Profile updated for Morgan"].waitForExistence(timeout: 4))
        XCTAssertFalse(error.exists)
        XCTAssertEqual(name.value as? String, "Morgan")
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
