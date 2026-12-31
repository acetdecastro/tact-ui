import SwiftUI
import TactTokens
import TactUI

struct CatalogView: View {
    @AppStorage("tact.catalog.openedSource") private var openedSource = false
    @Environment(\.colorScheme) private var scheme
    @State private var product = TactTokens.ProductTheme.standard
    @State private var appearance: ColorScheme?
    @State private var query = ""

    var body: some View {
        let results = matches
        TabView {
            NavigationStack {
                List {
                    if results.isEmpty {
                        TactEmptyState("No examples found", detail: "Try a component name like Button.") {
                            TactButton("Clear search", variant: .secondary) { query = "" }
                        }
                    } else {
                        if !openedSource && query.isEmpty {
                            Text("Tap Swift in an example to copy code.")
                                .font(.subheadline)
                                .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
                                .listRowBackground(Color.clear)
                                .accessibilityIdentifier("catalog.hint")
                        }
                        section("Components", results.filter { $0.info.category == .components })
                        section("Product patterns", results.filter { $0.info.category == .patterns })
                    }
                }
                .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always),
                            prompt: "Search examples")
                .navigationTitle("Tact UI")
                .navigationDestination(for: Sample.self) { sample in
                    sample.example
                        .navigationTitle(sample.info.title)
                        .navigationBarTitleDisplayMode(.inline)
                        .swiftSource(sample.filename, opened: $openedSource)
                }
            }
            .tabItem { Label("Catalog", image: "CatalogTab") }
            NavigationStack {
                SettingsSample(product: $product, appearance: $appearance)
                    .navigationTitle("Settings")
                    .swiftSource("SettingsSample", opened: $openedSource)
            }
            .tabItem { Label("Settings", image: "SettingsTab") }
        }
        .tactProductTheme(product)
        .preferredColorScheme(appearance)
    }

    private var matches: [Sample] {
        let term = query.trimmingCharacters(in: .whitespacesAndNewlines)
        return Sample.allCases.filter {
            term.isEmpty || "\($0.info.title) \($0.info.subtitle) \($0.info.keywords)".localizedStandardContains(term)
        }
    }

    @ViewBuilder private func section(_ title: String, _ results: [Sample]) -> some View {
        if !results.isEmpty {
            Section(title) {
                ForEach(results, id: \.self) { sample in
                    NavigationLink(value: sample) {
                        TactListRow(sample.info.title, detail: sample.info.subtitle)
                    }
                    .accessibilityIdentifier("catalog.\(sample.rawValue)")
                }
            }
        }
    }
}

private enum Sample: String, CaseIterable {
    case actions, forms, feedback, information, data, overlays
    case product, onboarding, workspace, billing, attachments

    enum Category { case components, patterns }

    var filename: String { rawValue.capitalized + "Sample" }

    var info: (category: Category, title: String, subtitle: String, keywords: String) {
        switch self {
        case .actions:
            (.components, "Actions", "Buttons, loading and selection",
             "TactButtonStyle TactButton TactIconButton TactIcon TactActionBar")
        case .forms:
            (.components, "Forms", "Profile fields and validation", "TactField input account TextField Picker Toggle")
        case .feedback:
            (.components, "Feedback", "Offline recovery, notices and toasts",
             "TactNotice TactTone TactToast TactSkeleton TactEmptyState error")
        case .information:
            (.components, "Information", "Metrics, avatars and status",
             "TactCard TactMetric TactListRow TactAvatar TactStatus TactTone")
        case .data:
            (.components, "Data", "Charts, search and filters", "TactSparkline TactTrend Swift Charts")
        case .overlays:
            (.components, "Overlays", "Sheets, menus and confirmation", "contextMenu confirmationDialog")
        case .product:
            (.patterns, "Product previews", "Folio, Ledger and Relay", "themes bookmark invoice task")
        case .onboarding:
            (.patterns, "Sign in and onboarding", "Preview the first session", "authentication SecureField")
        case .workspace:
            (.patterns, "Workspaces", "Switch teams and edit roles", "organization members settings")
        case .billing:
            (.patterns, "Subscription", "Review a plan change", "billing pricing")
        case .attachments:
            (.patterns, "Attachments", "Choose and remove local files", "upload fileImporter")
        }
    }

    @MainActor @ViewBuilder var example: some View {
        switch self {
        case .actions: ActionsSample()
        case .forms: FormsSample()
        case .feedback: FeedbackSample()
        case .information: InformationSample()
        case .data: DataSample()
        case .overlays: OverlaysSample()
        case .product: ProductSample()
        case .onboarding: OnboardingSample()
        case .workspace: WorkspaceSample()
        case .billing: BillingSample()
        case .attachments: AttachmentsSample()
        }
    }
}
