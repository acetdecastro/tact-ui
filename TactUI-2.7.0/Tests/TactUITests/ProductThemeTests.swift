import TactTokens
import Testing

@Test func productDefaultsPreserveExistingControls() {
    let standard = TactTokens.ProductTheme.standard
    #expect(standard.corners == .round)
    #expect(standard.primaryBackground.light == TactTokens.colorActionPrimaryBackground.light)
    #expect(standard.primaryBackground.dark == TactTokens.colorActionPrimaryBackground.dark)
    #expect(standard.rowGap == TactTokens.densityComfortableRowGap)
    #expect(standard.durationPress == TactTokens.durationPress)
}

@Test func productPresetsUseSharedRoles() {
    let ledger = TactTokens.ProductTheme.ledgerV1
    #expect(ledger.rawValue == "ledger-v1")
    #expect(ledger.rowGap == TactTokens.densityCompactRowGap)
    #expect(ledger.corners == .crisp)
    #expect(ledger.durationSelection == TactTokens.durationSelection * 0.75)
    for product in TactTokens.ProductTheme.allCases {
        #expect(product.primaryBackground.light != product.primaryBackground.dark)
        #expect(product.primaryForeground.light == TactTokens.colorActionPrimaryForeground.light)
        #expect(product.primaryForeground.dark == TactTokens.colorActionPrimaryForeground.dark)
        #expect(product.durationTransition <= TactTokens.durationTransition)
    }
}

#if canImport(SwiftUI)
import SwiftUI
import TactUI

@Test func productSelectionStaysInItsEnvironment() {
    var values = EnvironmentValues()
    #expect(values.tactProductTheme == .standard)
    values.tactProductTheme = .folioV1
    #expect(values.tactProductTheme.fontDesign == .serif)
    #expect(EnvironmentValues().tactProductTheme == .standard)
}
#endif
