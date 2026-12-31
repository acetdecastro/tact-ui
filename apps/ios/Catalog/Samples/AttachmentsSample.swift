import SwiftUI
import TactTokens
import TactUI
import UniformTypeIdentifiers

struct AttachmentsSample: View {
    @Environment(\.colorScheme) private var scheme
    @State private var choosing = false
    @State private var filename: String?
    @State private var failed = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: TactTokens.space4) {
                Text("Project brief").font(.title2.weight(.medium))
                Text("Choose a PDF or plain text file. This preview keeps only the file name. Nothing is uploaded.")
                    .foregroundStyle(TactTokens.colorTextSecondary.color(for: scheme))
                if failed {
                    TactNotice("The file couldn’t be selected. Choose another file.", tone: .error)
                }
                if let filename {
                    TactListRow(filename) {
                        TactButton("Remove", variant: .secondary) { self.filename = nil }
                    }
                }
                TactButton(filename == nil ? "Choose file" : "Replace file", icon: .plus) {
                    failed = false
                    choosing = true
                }
            }
            .padding()
        }
        .fileImporter(isPresented: $choosing, allowedContentTypes: [.pdf, .plainText]) { result in
            switch result {
            case .success(let url): filename = url.lastPathComponent
            case .failure: failed = true
            }
        }
    }
}
