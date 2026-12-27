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
