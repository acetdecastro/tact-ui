---
name: tact-ui
description: Integrate, compose or review tact-ui screens in React and SwiftUI apps. Use when the user asks for tact-ui or the target already uses @tact-ui/react, @tact-ui/tokens, TactUI or TactTokens.
---

# tact-ui

Identify the target app, its installed version and its existing theme before choosing controls. Read [React](references/react.md) for web work or [SwiftUI](references/swiftui.md) for native work. For a feature on both platforms, share the user outcome, labels and state transitions. Keep interaction and navigation native to each platform.

## Find an example

The CLI-installed skill includes an offline catalog. Resolve these paths relative to this file. Search by intent, then inspect the relevant public API and example. Append `--json` for structured results.

```sh
node scripts/catalog.mjs search "date"
node scripts/catalog.mjs show DateField
node scripts/catalog.mjs search "swift forms"
node scripts/catalog.mjs show FormsSample
```

If installed from source without the helper, use the package lookups in the platform guide. Prefer the host's installed types and sources when versions differ. Copy the composition and replace demo timers, test records and fake services with the app's own state and data flow.

For a new integration, use the project's trusted tact-ui CLI archive with Node 24. Run `npx --yes "file:/absolute/path/to/tact-ui-cli-2.4.0.tgz" init` in the React app or append `--platform swift` for SwiftUI. Substitute the actual archive path and version, keeping the `file:` prefix. The unscoped npm package named `tact-ui` belongs to another project.

## Compose and verify

- Lead with one task and one primary action. Use a card to group one subject, leaving comparable metrics or rows on a shared baseline.
- Use semantic colors and preserve the app's theme. Pair color with a text label. Keep density independent of appearance.
- Preserve draft input after errors. Use persistent feedback for retry and brief confirmations for success. Keep important actions such as Undo available after a toast disappears.
- Run the host's relevant build and tests. Check light and dark appearances, narrow layouts, long labels, reduced motion and recovery after failure. Report which checks ran and which still require a device or human review.
