---
name: tact-ui
description: Install, upgrade, compose or review tact-ui in React and SwiftUI apps. Use when the user asks for tact-ui or the target already uses @tact-ui/react, @tact-ui/tokens, TactUI or TactTokens.
metadata:
  version: "2.10.1"
---

# tact-ui

Identify the target app, its installed version and its existing theme before choosing controls. Read [React](references/react.md) for web work or [SwiftUI](references/swiftui.md) for native work. For a feature on both platforms, share the user outcome, labels and state transitions. Keep interaction and navigation native to each platform.

## Scrollable React layouts

Use the built-in Drawer and Dialog scroll lock. Remove old backdrop width overrides and check in-page links with the drawer closed on mobile WebKit. For custom overflow regions, use `tact-scrollbar` and the `scrollbarRef` export from `@tact-ui/react`. Only opt into page styling when requested. In that case put the class on `html` and return `scrollbarRef(document.documentElement)` from a single mount effect for cleanup. Keep SwiftUI scrolling native.

From 2.10.1, match the viewport scrollbar to the page by setting `--tact-color-canvas` on `html.tact-scrollbar`. Remove any WebKit scrollbar background workaround. Keep nested tracks transparent. Verify both themes with rendered pixels, including the space beside the thumb.

With page styling enabled, keep the vertical desktop thumb visible at rest. Nested regions reveal their thumbs on hover or scroll and stay visible during a drag. Use the shared 7px thumb and 11px grab area. For custom sizes, set `--tact-scrollbar-thickness` and `--tact-scrollbar-grab` together on the region. Leave native touch and forced-color behavior intact. Test keyboard scrolling with the pointer outside the region.

## Test React interactions

Wait for the intended keyboard target to have focus before pressing a key. After a dialog closes, check where focus returns before starting another action. A newly visible row can appear before that handoff finishes.

Check the relevant copy control’s success status before reading the clipboard. Observe short animations from before the interaction and wait for layout transitions to finish before measuring geometry. Use a controlled browser clock for time-limited states such as toast expiry. Avoid fixed sleeps and test retries that hide timing bugs.

When an action starts a loading timer, let the page hydrate and wait for the control to become interactive before pausing the browser clock. Trigger the action, then check the loading indicator immediately before and at the deadline. For a one-second preview, advance virtual time by 999 ms, verify the skeleton is visible, then advance 1 ms and verify the content appears.

## Find an example

The CLI-installed skill includes an offline catalog. Resolve these paths relative to this file. Search by intent, then inspect the relevant public API and example. Append `--json` for structured results.

```sh
node scripts/catalog.mjs search "date"
node scripts/catalog.mjs show DateField
node scripts/catalog.mjs show "Conflicting edits"
node scripts/catalog.mjs search "swift forms"
node scripts/catalog.mjs show FormsSample
node scripts/catalog.mjs show ProductSample
```

If installed from source without the helper, use the package lookups in the platform guide. Prefer the host's installed types and sources when versions differ. Copy the composition and replace demo timers, test records and fake services with the app's own state and data flow.

## Install or upgrade

When the user requests setup, choose one command from the app root with Node 24, npm 11 and Git. Keep the full GitHub path and `cli-` tag prefix. The npm name `tact-ui` belongs to a different project.

```sh
# React and the project skill
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --skill
# SwiftUI and the project skill
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
# Project skill only
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 skill install
```

Omit `--skill` for the library alone. Append `--dry-run --json` to inspect destinations. For a trusted local archive, replace the GitHub argument with `"file:/absolute/path/to/tact-ui-cli-2.10.1.tgz"`.

An older skill can block installation before any project files change. On `CONFLICT`, inspect the reported path. For a requested skill upgrade, preserve the prior `.agents/skills/tact-ui/` outside skill discovery directories, reinstall and review local edits before restoring them. For a global install, use `skill install --global` and the skill under `${CODEX_HOME:-$HOME/.codex}/skills/`. Start a new session after updating the skill. Keep older vendor folders until the app passes its checks.

## Compose and verify

- Lead with one task and one primary action. Use a card to group one subject, leaving comparable metrics or rows on a shared baseline.
- Use semantic colors and preserve the app's theme. Pair color with a text label. Keep density independent of appearance.
- Preserve draft input after errors. Use persistent feedback for retry and brief confirmations for success. Keep important actions such as Undo available after a toast disappears.
- For shared records, keep the draft and the last confirmed revision separate. On conflict, show the latest value and let the user decide what to keep. Check access again after signing in and use the same request ID when retrying an unconfirmed write to an idempotent service.
- Run the host's relevant build and tests. Check light and dark appearances, narrow layouts, long labels, reduced motion and recovery after failure. Report which checks ran and which still require a device or human review.
