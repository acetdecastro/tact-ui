# tact-ui changes

## 2.10.1

- The desktop viewport scrollbar on `html.tact-scrollbar` follows `--tact-color-canvas` through theme changes. This eliminates the gray strip in WebKit dark mode. Nested tracks remain transparent and the 7px thumb retains its 11px grab area.
- Browser tests check painted scrollbar colors and transitions, and wait for hydration before pausing virtual time.
- The [GitHub installer](docs/cli.md) at `cli-v2.10.1` includes the updated [agent skill](skills/tact-ui/SKILL.md) and matching React, token and SwiftUI packages. [Upgrade from 2.10.0](MIGRATION.md#moving-from-2100-to-2101) and remove the WebKit background workaround.

## 2.10.0

- The [GitHub installer](docs/cli.md) at `cli-v2.10.0` bundles matching React, token and SwiftUI packages. The [agent skill](skills/tact-ui/SKILL.md) covers timing tests during hydration. [Upgrade from 2.9](MIGRATION.md#moving-from-29-to-210) without changing component code.
- The Relay skeleton test lets sign-in become interactive before pausing the clock. The loading tests check that placeholders remain visible at 999 ms and give way to content at 1,000 ms.

## 2.9.0

- The [GitHub installer](docs/cli.md) at `cli-v2.9.0` bundles matching React, token and SwiftUI packages. The [agent skill](skills/tact-ui/SKILL.md) adds browser testing guidance. [Upgrade from 2.8](MIGRATION.md#moving-from-28-to-29) without changing component code.
- The Firefox offline test waits for dialog focus to settle before sending Enter. Other browser tests now check focus, clipboard completion and layout transitions, and use virtual time for transient states.

## 2.8.0

- The [GitHub installer](docs/cli.md) at `cli-v2.8.0` bundles matching React, token and SwiftUI packages and an updated agent skill. See the [2.7 upgrade guide](MIGRATION.md#moving-from-27-to-28).
- [Custom scrollbars](README.md#scrollable-regions) use a 7px thumb in an 11px grab area. The opt-in vertical desktop page thumb stays visible at rest.
- Nested scrollbars appear independently on hover or scroll, including keyboard scrolling. They remain visible during drags and fade after 400ms of inactivity when the pointer is away.

## 2.7.0

- The [GitHub installer](docs/cli.md) at `cli-v2.7.0` bundles the matching React, token and SwiftUI packages and updated agent skill. See the [2.6 upgrade guide](MIGRATION.md#moving-from-26-to-27).
- React components share [native scrollbar styling](README.md#scrollable-regions) with theme and motion tokens, independent nested regions and opt-in page scrollbars.
- Drawers and dialogs preserve page width on mobile WebKit and compensate for traditional scrollbars. In-page links keep their intended scroll position after closing. Remove the temporary backdrop width workaround.

## 2.6.0

- The [GitHub installer](docs/cli.md) at `cli-v2.6.0` delivers matching 2.6.0 packages and an updated agent skill for React and SwiftUI. [Upgrade from 2.5](MIGRATION.md#moving-from-25-to-26) with your existing skill edits and rollback files preserved.
- Both Rezly starters can [share a waitlist](apps/showcase/starters/README.md#share-a-list-with-the-iphone-simulator) on a local service. Host and viewer sessions, stale updates, lost replies and retry now run against real requests. The default lists still live on each device.
- The [conflicting edits pattern](apps/showcase/docs/previews/ResolveEdits.tsx) lets people compare drafts with a newer server version and choose what to save. The offline catalog includes the same example.
- React forms retain error descriptions, sign-in focus and retry actions. SwiftUI fields expose validation errors as high-priority accessibility content. WebKit clears prefilled dates correctly.
- [Verification](docs/quality.md) adds Firefox and WebKit interaction tests alongside Chromium, simulator accessibility audits and two-client waitlist tests. Install the pinned engines with `npx playwright install chromium firefox webkit`.

## 2.5.0

- The [GitHub installer](docs/cli.md) at `cli-v2.5.0` bundles matched React, token and SwiftUI packages. Install the `$tact-ui` agent skill per project or for the current user. Its offline catalog includes copyable React and SwiftUI examples and supports JSON output.
- The iPhone catalog adds searchable Folio, Ledger and Relay previews. Switch between products without losing progress, then copy the Swift source or look up `ProductSample` in the agent catalog.
- On phones, Ledger brings invoices closer to search and shares list tools with Relay. Folio shows how to drag the bookmark and groups history filters in a sheet. Relay connects the daily queue to task progress and the next due task.
- Both Rezly starters guide hosts through the first guest, seating and returning a party. The iOS starter adds haptic feedback, and both apps confirm saved changes.
- See the [upgrade steps](MIGRATION.md#moving-from-24-to-25) to retain your 2.4 installation for rollback and refresh the agent skill.

## 2.4.0

- Added native actions, forms, feedback and information components. The iPhone catalog includes 11 copyable examples, system settings and native navigation, overlays and charts.
- Added eight React patterns, including account setup, organization roles, plans, attachments and offline recovery. Examples accept product-owned integrations.
- Folio, Ledger, Relay and Rezly have opt-in v1 themes across web and SwiftUI. Existing products retain their defaults.
- The release includes a self-contained Swift package, a web installer, two Rezly starters and ZIP checksums. Visual comparisons, cold-load budgets and simulator UI tests guard the release.
- Indexed task relationships, shared report aggregation and on-demand workspace and search loading reduce repeated work.

- Try the Folio bookmark, Ledger chart and Relay task on the homepage. The examples directory links each product to its component guides.
- Added Accordion for grouped sections and Kbd and KbdGroup for shortcut hints. Local setup and documentation search demonstrate both patterns.
- Skip links bypass the guide index, the selected guide stays in view and manual copy instructions remain available when clipboard access fails.

## 2.3.0

- Avatar groups overlap through the overflow button. Compact secondary controls use smaller corners. Resize handles appear on header hover or keyboard focus and stop before the last visible column.
- Component CSS uses the components layer. Tailwind utilities can adjust spacing directly. Relay and Ledger refine completion marks, sidebar controls and payment trends.
- Guides render on the server and load individual examples. DataTable reuses its layout and animated icons share a motion preference listener. Folio separates reading, history and settings.
- Local packages include the MIT license. React includes an offline catalog and calendar, charts and data-table entry points. The installer detects the app’s package manager.

## 2.2.0

- DataTable adds keyboard and pointer resizing, column ordering, a pinned column and compact rows. Ledger and Relay remember each layout in the current tab.
- Added Timeline and AvatarGroup with keyboard-accessible roster overflow. Skeleton supports circle and block shapes. Drawer actions sit at the bottom of short panels.
- Added optional relative date shortcuts, grouped Combobox results and a loading state for asynchronous queries. Actionable toasts can show a remaining-time indicator. EmptyState exposes first-use, loading, filtered and unavailable states.
- Folio opens a reading timeline from each title. Ledger shows an invoice timeline from both views. Relay connects project contributors, deadlines and edit drawers to the workspace.

## 2.1.1

- Folio merges delayed edits into the latest stored history. Undo retains independent sessions from other tabs.
- Relay keeps pending task completions across workspace routes. Ledger tracks payments independently across Overview and Invoices and blocks duplicate payment requests.

## 2.1.0

- Table supports sticky headers, aligned cells and selected rows. TableContainer shows available horizontal scrolling directions.
- FilterBar and FilterChip expose active constraints. Ledger and Relay remember desktop widths per table and tab.
- Demo controls simulate delays, errors, warnings, offline saves and isolated empty records. Editors protect unfinished changes.
- Folio stores full reading dates and supports filtering by author, minutes and calendar range.

## 2.0.0

This local distribution combines the following roadmap milestones. Existing React imports remain available.

- **Icons** — Shared Kubai Line icons for sorting, mixed selections and keyboard shortcuts. SwiftUI uses the same artwork for actions and trends.
- **1.6 Navigation** — Sidebar, NavigationGroup, Breadcrumbs and CommandPalette. Relay supports Command or Control plus K.
- **1.7 Forms** — InputGroup, DateRangePicker, MultiSelect and FileUpload. Ledger filters invoices by date range and customer. Folio imports reading sessions locally.
- **1.8 Visualization** — LineChart, Sparkline and Trend. Ledger exposes exact monthly payments and Folio shows session duration.
- **1.9 Productivity** — InlineEdit, ContextMenu and named views. Save filters, sort order and optional columns in Ledger and Relay.
- **2.0 Distribution** — Shared component guides, compatibility checks, accessible keyboard paths and local package verification.

## 1.5.0

- Added ActionBar for selection counts and batch actions, with a live example and reduced motion support.
- Ledger exports selected invoices on the current page. Relay assigns tasks or changes their status with one Undo. Folio History removes selected sessions with Undo.
- Ledger and Relay offer optional columns. Long Relay task tables keep their headings visible on desktop.

## 1.4.0

- Sortable table headings reserve room for a direction indicator. Interactive rows highlight on hover and keyboard focus.
- Ledger shows matching invoice counts and filter reset. Relay supports task and project search, title sorting and due dates with undated tasks last. Folio History supports title and author search and duration sorting.

## 1.3.0

- Added DateField and Calendar with keyboard navigation and date-only values. Ledger constrains invoice deadlines to the issue date or later. Relay supports optional task deadlines.
- Added the TactTokens and TactUI Swift package products, a button style, an outlined card and native examples for Folio, Ledger and Relay.
- Desktop scrollbars remain visible while idle. The showcase uses a layered tile logo and borderless Cancel actions.

## 1.2.0

- Added Avatar with three sizes, optional photos, automatic initials and custom fallbacks. Folio, Ledger and Relay now share it.
- Added Progress with continuous, segmented and indeterminate tracks. Relay shows one step per task up to 16 tasks. Folio keeps its moving bookmark as the progress visual.
- Added Collapsible and CollapsibleIndicator. Relay uses them for Reports in the sidebar and navigation drawer.
- Added Popover and PopoverClose for non-modal panels. Folio’s introduction, Ledger reports and settings, and Relay’s sign-in appearance controls now open beside their triggers.
- Added four interactive guides, copyable examples, search entries and checks in both packaged React hosts.

## 1.1.0

- Combobox accepts strings and structured options with a value, label, optional description and disabled state. Relay searches project names and saves project IDs.
- Notice and Toast support the five Status tones. Notice also accepts an explicit alert role for urgent messages. Folio, Ledger and Relay use the new feedback styles.
- The theme customizer previews Relay alongside Folio and Ledger. Copying CSS includes both color pairs and respects explicit appearance choices when the system theme changes.
- Fixed Tailwind discovery in the isolated consumer check on GitHub Actions. The plain host check now inspects the dependency tree without caching a missing Tailwind module.
- Documentation search keeps keyboard focus on the selected icon when the dialog closes. Tab reaches its Copy button.
- Fixed the sideways jump when a dialog releases the page scrollbar. Notifications now overlap and expand on hover or keyboard focus. Relay keeps Undo on the latest change and uses `useToast().update` to remove earlier shortcuts without resetting their timers.
- Added an outlined Card with optional header, title, description, action, content and footer. Relay uses it for the featured task and project summary.
- Added Relay, a project management example with simulated access, a collapsible sidebar and a shared workspace for projects and tasks.
- Relay’s Projects page switches between List and Cards and remembers the choice until sign-out.
- Added `FolderIcon`, `SidebarIcon`, `LayoutListIcon` and `LayoutGridIcon` to the Kubai adapter and icon directory.

## 1.0.0

This is the first local release bundle. The headings below group the roadmap work included in 1.0.0. The intermediate milestones were developed together.

### 0.2 · Interactions

- Added persistent Notice feedback, SegmentedControl and Tabs. Keyboard focus follows the selected tab or choice.
- Extended Menu with named groups, links, separators, icons, destructive actions and placement. Added Dialog sizes, a footer, DialogClose and a shared TooltipProvider.
- Added leading, trailing and clear controls to TextInput. Search includes props, tokens, icons and appearance commands.
- Added a motion gallery for state changes, dialog timing, layout movement and Folio’s ribbon.

### 0.3 · Product flows

- Added Textarea, NumberField, Combobox, Autocomplete, AlertDialog, Drawer and ToastProvider with useToast. Select supports grouping, descriptions and sizes. TableContainer and TableSortHead handle keyboard overflow and sorting semantics.
- Folio persists sessions and daily goals. Ledger supports simulated payments, updates related totals, charts, filters, details and exports, and offers Undo.
- Added state comparisons, narrow-screen coverage and a verification workflow for the web and Swift packages.

### 0.4 · Adoption

- Added scoped preview appearance, a theme customizer, 14 additional icons and searchable token and icon directories.
- Added the generated plain-text index and JSON reference, including import names and runnable examples.
- Added a versioned ZIP and installer with archive integrity checks and relative dependencies.

### 1.0 · Compatibility

The [migration guide](MIGRATION.md) defines the v1 public surface. Verification includes standalone snippet compilation, public imports, generated SwiftUI parity and a clean reinstall in an independent React project. The release does not require a registry account.

## 0.1.0

Initial workspace with the token generator, React library, local documentation, Folio and Ledger.
