import TactTokens
import Testing

@Test func publicTokens() {
    #expect(TactTokens.densityComfortableControlHeight >= 44)
    #expect(TactTokens.space4 == 4 * TactTokens.space1)
    #expect(TactTokens.colorTextPrimary.light == TactTokens.inkLight)
    #expect(TactTokens.colorTextPrimary.dark == TactTokens.inkDark)
}

#if canImport(SwiftUI)
import SwiftUI
@testable import TactUI

@Test func cornerPresets() {
    var values = EnvironmentValues()
    #expect(values.tactCorners == .round)
    #expect(values.tactCorners.control == TactTokens.radiusMd)
    #expect(values.tactCorners.surface == TactTokens.radiusLg)
    for preset in TactTokens.Corners.allCases {
        values.tactCorners = preset
        #expect(values.tactCorners.control < values.tactCorners.surface)
        #expect(values.tactCorners.surface < values.tactCorners.overlay)
    }
}

@Test func kubaiPathsFitViewBox() {
    let viewBox = CGRect(x: 0, y: 0, width: 24, height: 24)
    for name in TactIcon.Name.allCases {
        #expect(!name.path.isEmpty)
        #expect(viewBox.contains(name.path.boundingRect))
    }
}

@Test func actionColors() {
    let ink = TactTokens.colorActionPrimaryForeground
    let fill = TactTokens.colorActionPrimaryBackground
    #expect(ink.value(for: .light) == ink.light)
    #expect(ink.value(for: .dark) == ink.dark)
    #expect(ink.light != fill.light)
    #expect(ink.dark != fill.dark)
}
#endif
