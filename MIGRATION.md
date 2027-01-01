# Upgrading tact-ui

## Moving from 2.10.0 to 2.10.1

Keep the 2.10.0 vendor folder and save the current project files for rollback. If you have an existing agent skill, move `.agents/skills/tact-ui/` outside the skills directory first. Save any customizations. The installer stops if the existing files differ.

Run **one** of these commands from the app root. Omit `--skill` to install only the library.

**React**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --skill
```

Commit `vendor/tact-ui/2.10.1/`, the manifest and lockfile together. Existing imports and stylesheets still work. Remove any `body::-webkit-scrollbar` background workaround. If your page uses a custom background, set `--tact-color-canvas` on `html.tact-scrollbar` to the same color. Nested tracks stay transparent.

**SwiftUI**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
```

Switch your local package reference in Xcode or `Package.swift` to `Vendor/TactUI-2.10.1`. Keep the existing product links. Rebuild the app. No Swift source changes are required.

For a global skill, omit `--skill`, move the previous `$CODEX_HOME/skills/tact-ui/` or `~/.codex/skills/tact-ui/` outside the skills directory and follow the [global install steps](docs/cli.md#agent-skill). Start a new agent session after updating the skill.

**Rollback** — Restore the previous React manifest and lockfile and reinstall using `vendor/tact-ui/2.10.0/`, or restore the Swift package reference to `Vendor/TactUI-2.10.0`. Restore the saved 2.10.0 skill, rebuild and rerun the app’s tests.

## Moving from 2.9 to 2.10

Keep the 2.9.0 vendor folder and save the current project files for rollback. If you have an existing agent skill, move `.agents/skills/tact-ui/` outside the skills directory first. Save any customizations. The installer stops if the existing files differ.

Run **one** of these commands from the app root. Omit `--skill` to install only the library.

**React**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.0 init --skill
```

Commit `vendor/tact-ui/2.10.0/`, the manifest and lockfile together. Existing imports and stylesheets still work. No component or styling changes are required. The updated agent skill explains when to pause the browser clock for loading tests.

**SwiftUI**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.0 init --platform swift --skill
```

Switch your local package reference in Xcode or `Package.swift` to `Vendor/TactUI-2.10.0`. Keep the existing product links. Rebuild the app. No Swift source changes are required.

For a global skill, omit `--skill`, move the previous `$CODEX_HOME/skills/tact-ui/` or `~/.codex/skills/tact-ui/` outside the skills directory and follow the [global install steps](docs/cli.md#agent-skill). Start a new agent session after updating the skill.

**Rollback** — Restore the previous React manifest and lockfile and reinstall using `vendor/tact-ui/2.9.0/`, or restore the Swift package reference to `Vendor/TactUI-2.9.0`. Restore the saved 2.9 skill, rebuild and rerun the app’s tests.

## Moving from 2.8 to 2.9

Keep the 2.8.0 vendor folder and save the current project files for rollback. If you have an existing agent skill, move `.agents/skills/tact-ui/` outside the skills directory first. Save any customizations. The installer stops if the existing files differ.

Run **one** of these commands from the app root. Omit `--skill` to install only the library.

**React**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.9.0 init --skill
```

Commit `vendor/tact-ui/2.9.0/`, the manifest and lockfile together. Existing imports and stylesheets still work. No component or styling changes are required. The updated agent skill covers browser tests for focus, clipboard feedback and animations.

**SwiftUI**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.9.0 init --platform swift --skill
```

Switch your local package reference in Xcode or `Package.swift` to `Vendor/TactUI-2.9.0`. Keep the existing product links. Rebuild the app. No Swift source changes are required.

For a global skill, omit `--skill`, move the previous `$CODEX_HOME/skills/tact-ui/` or `~/.codex/skills/tact-ui/` outside the skills directory and follow the [global install steps](docs/cli.md#agent-skill). Start a new agent session after updating the skill.

**Rollback** — Restore the previous React manifest and lockfile and reinstall using `vendor/tact-ui/2.8.0/`, or restore the Swift package reference to `Vendor/TactUI-2.8.0`. Restore the saved 2.8 skill, rebuild and rerun the app’s tests.

## Moving from 2.7 to 2.8

Keep the 2.7.0 vendor folder and save the current project files for rollback. If you have an existing agent skill, move `.agents/skills/tact-ui/` outside the skills directory first. Save any customizations. The installer stops if the existing files differ.

Run **one** of these commands from the app root. Omit `--skill` to install only the library.

**React**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.8.0 init --skill
```

Commit `vendor/tact-ui/2.8.0/`, the manifest and lockfile together. Existing imports and stylesheets still work. Check narrow panels for wrapping where the browser reserves space for the wider scrollbar. The new defaults are 7px for the thumb and 11px for the grab area. To retain the previous sizes, set `--tact-scrollbar-thickness: 5px` and `--tact-scrollbar-grab: 9px` on the scrolling region. [Page styling](README.md#scrollable-regions) remains opt-in. The vertical desktop page thumb now stays visible when idle.

**SwiftUI**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.8.0 init --platform swift --skill
```

Switch your local package reference in Xcode or `Package.swift` to `Vendor/TactUI-2.8.0`. Keep the existing product links. Rebuild the app. SwiftUI continues to use native scrolling.

For a global skill, omit `--skill`, move the previous `$CODEX_HOME/skills/tact-ui/` or `~/.codex/skills/tact-ui/` outside the skills directory and follow the [global install steps](docs/cli.md#agent-skill). Start a new agent session after updating the skill.

**Rollback** — Restore the previous React manifest and lockfile and reinstall using `vendor/tact-ui/2.7.0/`, or restore the Swift package reference to `Vendor/TactUI-2.7.0`. Restore the saved 2.7 skill, rebuild and rerun the app’s tests.

## Moving from 2.6 to 2.7

Keep the 2.6.0 vendor folder and save the current project files for rollback. If you have an existing agent skill, move `.agents/skills/tact-ui/` outside the skills directory first. Save any customizations. The installer stops if the existing files differ.

Run **one** of these commands from the app root. Omit `--skill` to install only the library.

**React**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.7.0 init --skill
```

Commit `vendor/tact-ui/2.7.0/`, the manifest and lockfile together. Existing imports and stylesheets still work. Remove any temporary `.tact-drawer-backdrop` width override. Verify same-page links with the drawer open on mobile WebKit. Component scrollbars update automatically. [Page styling](README.md#scrollable-regions) remains opt-in.

**SwiftUI**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.7.0 init --platform swift --skill
```

Switch your local package reference in Xcode or `Package.swift` to `Vendor/TactUI-2.7.0`. Keep the existing product links. Rebuild the app and check validation feedback on forms.

For a global skill, omit `--skill`, move the previous `$CODEX_HOME/skills/tact-ui/` or `~/.codex/skills/tact-ui/` outside the skills directory and follow the [global install steps](docs/cli.md#agent-skill). Start a new agent session after updating the skill.

**Rollback** — Restore the previous React manifest and lockfile and reinstall using `vendor/tact-ui/2.6.0/`, or restore the Swift package reference to `Vendor/TactUI-2.6.0`. Restore the saved 2.6 skill, rebuild and rerun the app’s tests.

## Moving from 2.5 to 2.6

Keep the 2.5.0 vendor folder and save the current project files for rollback. If you have an existing agent skill, move `.agents/skills/tact-ui/` outside the skills directory first. Save any customizations. The installer stops if the existing files differ.

Run **one** of these commands from the app root. Omit `--skill` to install only the library.

**React**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.6.0 init --skill
```

Commit `vendor/tact-ui/2.6.0/`, the manifest and lockfile together. Existing imports and stylesheets still work. Check the [conflicting edits pattern](apps/showcase/docs/previews/ResolveEdits.tsx) for a copyable draft recovery flow.

**SwiftUI**

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.6.0 init --platform swift --skill
```

Switch your local package reference in Xcode or `Package.swift` to `Vendor/TactUI-2.6.0`. Keep the existing product links. Rebuild the app and check validation feedback on forms.

For a global skill, omit `--skill`, move the previous `$CODEX_HOME/skills/tact-ui/` or `~/.codex/skills/tact-ui/` outside the skills directory and follow the [global install steps](docs/cli.md#agent-skill). Start a new agent session after updating the skill.

The [shared Rezly service](apps/showcase/starters/README.md#share-a-list-with-the-iphone-simulator) is optional. Upgrading the library leaves copied starter code and existing on-device waitlists intact. Use the 2.6.0 starter archive to try shared mode with test data.

**Rollback** — Restore the previous React manifest and lockfile and reinstall using `vendor/tact-ui/2.5.0/`, or restore the Swift package reference to `Vendor/TactUI-2.5.0`. Restore the saved 2.5 skill, rebuild and rerun the app’s tests.

## Moving from 2.4 to 2.5

Existing component imports, product presets and waitlist storage keys carry over. Use [the 2.5.0 npx installer](https://github.com/acetdecastro/tact-ui/blob/v2.5.0/docs/cli.md) from your app’s root. Keep the previous vendor directory until you have rebuilt the app and checked your workflows.

1. **Back up the skill.** If you installed an earlier skill, move `.agents/skills/tact-ui/` outside the skills directory and keep any edits. For a global install, move `$CODEX_HOME/skills/tact-ui/` or its default `~/.codex/skills/tact-ui/` instead. The installer checks all requested destinations before writing and stops if a managed file differs.
2. **Update the library.** Run the command for your platform below. Omit `--skill` for the library alone. If you manage a global skill, omit that flag and follow the [global installation instructions](https://github.com/acetdecastro/tact-ui/blob/v2.5.0/docs/cli.md#agent-skill) separately.
3. **Verify the upgrade.** Rebuild your app and run its tests. Start a new agent session after installing the skill. If you customized the old skill, review your edits against the new files before reapplying them.

### React

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.5.0 init --skill
```

Commit both tarballs under `vendor/tact-ui/2.5.0/` with the updated manifest and lockfile. To roll back, restore your previous manifest and lockfile and reinstall from the lockfile with the 2.4.0 tarballs still in place.

### SwiftUI

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.5.0 init --platform swift --skill
```

Change the local Swift package reference in Xcode or `Package.swift` from `Vendor/TactUI-2.4.0` to `Vendor/TactUI-2.5.0`. Keep the existing product links. To roll back, restore the previous path and rebuild.

On either platform, restore the backed-up skill when rolling back the library so the offline examples match the installed version.

## Moving from 2.3 to 2.4

Install both 2.4.0 web packages using the [installer](docs/distribution.md). Existing imports, CSS defaults and storage keys remain available. Add a product preset only when adopting a new brand. Set an explicit appearance on that scope to override its system default. Teams can keep their current corner and density overrides. See [the live presets](http://localhost:3000/docs/product-themes).

For Swift, keep the checkout reference or point Xcode at the extracted TactUI-2.4.0 directory. The existing TactButtonStyle initializer and TactCard calls remain supported. Rebuild any consuming projects. The new native controls and examples are additive. Check the upgrade with the [starter tests](apps/showcase/starters/README.md).

Browser tests now compare approved screenshots by default. See [the visual review process](docs/quality.md#web) before accepting a new image.

## Moving from 2.2 to 2.3

Install both 2.3.0 packages with the [local installer](docs/distribution.md). Keep existing root imports and stylesheets. Check any utilities or unlayered host CSS that target shared components, since those rules now win over the components layer. Set `--tact-avatar-ring` on a group to match a custom surface. DataTable omits the last visible column’s resize handle. No storage changes are required.

## Moving from 2.1 to 2.2

Install the matching React and token packages using the [local installer](docs/distribution.md). Existing imports continue to work. To adopt DataTable, replace Table and TableRow with DataTable and DataTableRow, pass column names in source order and keep hidden cells mounted. New date presets, Combobox grouping and toast countdowns are opt-in. Pass stable IDs to Timeline and AvatarGroup. Drawer footers now align with the bottom edge when space permits. The examples retain existing storage keys.

The 2.1.1 fixes apply to the showcase. Delayed writes survive navigation within a product. Reloading or closing the browser still ends simulated requests.

## Moving from 2.0 to 2.1

Install both 2.1.0 packages together. Existing table props work unchanged. Set `align="end"` on both numeric headers and cells. Pass `selected` for the row tint and retain a labelled checkbox for selection. Use `stickyHeader` within the intended scroll ancestor.

Folio maps legacy Today and Yesterday entries once using the local date on first load. Original calendar dates cannot be recovered. IDs, times, minutes and goals are retained. Imports accept an optional YYYY-MM-DD date and otherwise use the local day.

## Moving from 1.5 to 2.0

Install both 2.0.0 packages together using the [local installer](docs/distribution.md). Retain the existing CSS import. Existing component names, date strings and stored example data remain compatible. Enable the CommandPalette shortcut on only one palette per page. Scope command handlers and storage to the host application.

## Moving from 1.4 to 1.5

Use the [1.5.0 installer](docs/distribution.md) for both packages. ActionBar is optional. Pass the selected count and a clear callback. Keep selected IDs and the scope of each action in your application.

## Moving from 1.3 to 1.4

Use the [1.4.0 installer](docs/distribution.md) for both packages. The table API stays the same. Allow space for a 16px indicator on all sortable headers. When stacking rows, move the sort control above them and hide the header buttons from the tab order.

## Moving from 1.2 to 1.3

Use the [1.3.0 installer](docs/distribution.md) to update both packages together. Replace a date TextInput with DateField to add a calendar. Keep the name, ref and YYYY-MM-DD values. Use Calendar alone for inline selection. Existing React imports remain available. The scrollbar ref now applies the persistent scrollbar class.

For native projects, follow the [Swift package instructions](docs/swiftui.md). The generated file remains available for existing targets.

## Moving from 1.1 to 1.2

Use the matching installer to update both packages together. Existing imports and session data continue to work. Keep the previous vendor folder until the new lockfile passes a clean install and the app’s tests.

| Existing pattern | Optional migration |
| --- | --- |
| Initials in an account button | Provide a name to Avatar. Pass an image URL with `src` or supply an icon as `fallback`. Hide the avatar from assistive technology when the same name is adjacent. |
| Custom completion bar | Give Progress a value, a positive max and an accessible name. Choose `variant="segmented"` for short lists. For a custom visual, pass it as children and remove the old progressbar role. |
| Expandable section | Pass the existing button as the Collapsible trigger. Remove manual `aria-expanded`, panel IDs and visibility logic. Use `keepMounted` for drafts that should survive closing. |
| Quick settings dialog | Give Popover a trigger and a title. Use PopoverClose for Done. Keep Dialog for tasks that require focus containment. |

## Moving from 1.0 to 1.1

Install both packages together with the installer bundled with that release.

- Existing Combobox string lists still work. For separate IDs and labels, pass `items={[{ value: "p1", label: "Website launch" }]}`. Set `value` or `defaultValue` to the ID. Form data and `onValueChange` use that ID. Supply descriptions when labels repeat. Autocomplete still accepts free text.
- Notice and Toast default to `neutral`. Set `tone` to `success`, `information`, `warning` or `error` to add a visual cue. Keep the message clear on its own. Notice uses `role="status"` unless you explicitly request `role="alert"`.
- Hover or focus expands stacked toasts. Reusing a toast ID restarts its timer. Use `update(id, changes)` to preserve the remaining time unless you supply a new timeout. Add `update` to any test doubles that implement `ToastControls`.
- Replace a single-mode customizer rule with a fresh [theme export](http://localhost:3000/docs/theming#customizer) to follow system appearance. Keep the theme and density attributes on the same boundary.

## Moving from 0.1 to 1.0

1. Follow [the installation instructions](docs/distribution.md) from the consuming app. Replace both local dependencies together. Commit the vendored files with the updated npm lockfile.
2. Keep the existing stylesheet imports, font setup and named imports. If your local theme overrides a primary action color, pair it with a foreground. Check hover, keyboard focus, disabled, pending, light and dark states. The [customizer](http://localhost:3000/docs/theming#customizer) exports a scoped rule.
3. Run the consumer build and its interaction tests. Check overlays inside the boundary that sets appearance and density. Keep that parent free of clipping and transforms. Remove old vendored tarballs only after checking the lockfile.

### Component changes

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
