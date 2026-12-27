# Moving from 0.1 to 1.0

1. Follow [the installation instructions](docs/distribution.md) from the consuming app. Replace both local dependencies together. Commit the vendored files with the updated npm lockfile.
2. Keep the existing stylesheet imports, font setup and named imports. If your local theme overrides a primary action color, pair it with a foreground. Check hover, keyboard focus, disabled, pending, light and dark states. The [customizer](http://localhost:3000/docs/theming#customizer) exports a scoped rule.
3. Run the consumer build and its interaction tests. Check overlays inside the boundary that sets appearance and density. Keep that parent free of clipping and transforms. Remove old vendored tarballs only after checking the lockfile.

## Component changes

The original component names and token roles remain available. All new behavior below is opt-in for consuming apps.

| Existing pattern | Supported migration |
| --- | --- |
| Flat menu items | Keep `{label, onClick}` or add a label, separator, link or destructive command. Use `side` and `align` for placement. |
| Dialog with controlled Cancel | Keep controlled state or put `DialogClose` in the footer. Use `AlertDialog` for irreversible confirmation. |
| Individually delayed tips | Wrap adjacent Tooltip instances in one TooltipProvider to share warm-up. |
| Input with surrounding icons | Supply `leading`, `trailing` or `clearable`. The plain input remains unwrapped. Adorned inputs gain a wrapper. Keep refs on the input. |
| Native suggestions | Choose Autocomplete to accept a new value or Combobox to require a listed value. |
| Manual sort column | Pass an active direction and callback to TableSortHead. Sort the records in the application. Give TableContainer an accessible name. |
| Temporary undo banner | Keep Notice mounted and set its message to null when idle. Pass an action and restore focus when dismissing. Use ToastProvider for brief confirmations. |
| Pressed buttons for a choice | Use a named SegmentedControl for a value or Tabs for changing panels. Keyboard tests should use the radio and tab roles. |

## Supported surface

Versions of the React and token packages move together. The public contract covers documented package entry points, named exports and props, CSS variables, theme and density attributes, the scrollbar helper and the token manifest. The generated Swift file keeps its original constants. Internal class names, element nesting, example storage and demo data may change. Import icons through the package adapter.

Patch versions cover compatible fixes. Minor versions may introduce new roles and optional props. Removing or renaming a public export, removing a token or requiring a new prop calls for a major version and migration notes. Keep deprecated imports through the current major when practical. Check [the public imports](tests/public-api.ts), standalone examples and downstream builds before releasing.

## Demo data

Folio now remembers its daily goal and logged sessions on the current browser profile. Settings offers a confirmed reset. Ledger reads previously created invoices and remembers simulated payments for the current tab. Payments never reach a service. Both examples tolerate unavailable storage.
