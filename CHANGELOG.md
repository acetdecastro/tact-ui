# tact-ui changes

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
