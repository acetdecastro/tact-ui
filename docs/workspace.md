# Workspace features in 2.0

The local 2.0 package combines the 1.6–1.9 milestones. The [migration guide](../MIGRATION.md) covers installation alongside existing applications. All new React components have interactive guides with copyable source.

## Navigation and shortcuts

| Surface | Interaction |
| --- | --- |
| Relay | Command K or Ctrl K opens workspace search. Type part of a route or project name. Navigate results with arrows or Tab. Enter opens a result and Escape closes the palette. |
| Relay project detail | Breadcrumbs return to the filtered Projects list. NavigationGroup folds reports. The compact sidebar uses a menu, and the mobile layout uses a drawer. |
| Searchable lists | Command / or Ctrl / focuses list search outside an editor. Selection uses Escape after closing overlays. |
| Ledger invoices | Right-click an invoice number to open its commands. The visible Actions menu offers the same choices using keyboard or touch. |
| Ledger chart | Tab enters the series. Left and right move between months, Home and End jump to an endpoint, Enter pins a value and Escape clears it. A description list includes exact amounts. |
| Folio History | Select an author to edit. Enter saves trimmed text. Escape cancels. The previous value is available through Undo. |

## Filters and saved views

On phones, open **Invoice tools** or **Task tools** using the three-dot button. Choose **Saved views**, **Visible columns** or **Select** for the current list. Ledger also offers invoice export here. Closing a sheet returns focus to the tools button.

In Ledger, choose **Filters** and confirm with **Apply filters**. In Relay, choose **Filters and sort** and confirm with **Apply**. Closing either sheet before applying discards the draft. Folio’s **History → Filters** updates the result count as you make changes. Choose **Show** to return to the matching sessions.

A range can have just one bound. The start and end both count. A month selection clears the custom range. Customer selection matches any chosen customer and combines with all other filters. Export uses the resulting records. An explicit page selection narrows the export.

Use **Views** to save, apply or remove a named view in Ledger invoices or Relay tasks. Each stores the search, sort, filters and optional columns. Views contain no snapshot of the matching rows. They use session storage in the current tab and fall back to memory when writes fail. Signing out clears Relay views. No account sync is involved.

## Reading history import

Choose **History → Import**. The browser reads a JSON file locally, up to 100,000 bytes. Supply one to 100 entries, newest first. Each needs a nonempty title up to 150 characters and a whole number of minutes from 1 to 1,440. An optional author can contain up to 100 characters.

```json
[
  {"title":"Field notes","author":"A. Reyes","minutes":18},
  {"title":"Design journal","minutes":12}
]
```

Review the count and total before adding sessions. Invalid input leaves history untouched. The app assigns new IDs, today's label and the current local time. Reimporting the same file creates additional sessions. Undo reverses the last batch.

## Platform coverage

| Pattern | React | SwiftUI |
| --- | --- | --- |
| Foundations | Generated CSS and tokens | Generated TactTokens with light and dark adapters |
| Actions and grouping | Button, Card, ActionBar | TactButtonStyle, TactCard, TactActionBar |
| Compact data | Sparkline, Trend, Progress | TactSparkline, TactTrend, native ProgressView |
| Editing | InlineEdit, DateField, DateRangePicker, MultiSelect, InputGroup, FileUpload | The examples use native TextField, Toggle and DatePicker for single values |
| Workspace navigation | Sidebar, NavigationGroup, Breadcrumbs, CommandPalette, ContextMenu | Host application responsibility |
| Interactive charts and saved views | LineChart with accessible values and app-owned view storage | Host application responsibility |

Native parity covers shared tokens and the named patterns above. The complete product demos remain web applications. Test native rendering on target devices before release.

## Release checks

Run `npm run verify`, `swift build --target TactExamples`, `swift test` and `npm run pack:local`. The consumer tests install packed archives into plain React and existing Tailwind projects. They check that unused workspace modules stay out of the fixture and flag compressed component CSS above a 12 KiB review threshold. The threshold covers CSS alone and excludes fonts and host scripts.

## Demo controls in 2.1

Open How it works in Folio, Settings in the reader or Ledger, or Appearance in Relay. After signing in use Account → Display settings. Expand Demo controls. Settings apply to one product in the current tab. Simulate failure still previews a notice independently.

Choose Slow to delay a save or Fail to reject writes. Offline blocks writes until reconnection. Next action applies once to a valid write. Warning pauses for confirmation and Error keeps the draft for retry. Empty data opens an isolated sandbox. Restore discards temporary work. Reset clears simulations and cancels delayed writes. Signing out clears Relay controls.

Use Columns to hide optional fields or adjust desktop widths with the arrow keys. Reset widths affects only that table. FilterBar groups removable FilterChip buttons. The host owns counts, filter state and focus after removal.

## Context and activity in 2.2

Open a Folio title to see every reading session for that title and author, even when History is filtered. Dates use the stored calendar day. In Ledger, open an invoice from Overview or Invoices to compare issue, payment and due dates. Unpaid invoices have no payment event.

Relay derives contributors from assigned tasks. Open the overflow count to inspect the full roster. View deadlines lists dated open tasks in order. Edit an existing project or task in a drawer. New records still use a short dialog. The toast countdown pauses while the stack is expanded. Undo remains available from the account menu.

The reader, Ledger data views and signed-in Relay workspace show a one-second Skeleton preview on entry. Disable Preview loading under Demo controls to skip this delay in the current tab. Filters, sorting and navigation within a loaded Relay workspace stay immediate. The Skeleton guide offers a replay. Reduced motion and forced colors keep placeholders still. Use Demo controls → Slow to exercise saves. Try paying two different invoices, switch to Overview, and check both payments. Reset cancels outstanding simulations. One payment can fail and retry independently of the others.

In Ledger Invoices and Relay Tasks, drag a header divider or focus it and press Left or Right. Under Columns, choose a field and use Earlier or Later to move it. Pin keeps one field at the leading edge when scrolling. Compact rows reduces vertical padding. Reset layout restores order, pinning and density. Reset widths works independently. Each table remembers its preferences in the current tab. Stacked rows keep their original reading order.
