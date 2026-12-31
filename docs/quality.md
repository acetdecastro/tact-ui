# Release checks

## Web

Install the pinned browser builds with `npx playwright install chromium firefox webkit`, then run `npm run verify`. This includes a production build, browser tests, axe scans, standalone snippet checks and external app builds. The web CI uses macOS to match the Chromium rendering environment of the reviewed PNGs.

Chromium runs the full suite, including the screenshot and size checks below. Firefox and WebKit also run [the shared interaction tests](../playwright.config.ts) for keyboard navigation, forms, overlays, account access, offline recovery and batch actions. These include an axe scan of the accordion at phone width and reduced motion checks. To isolate an engine after `npm run build`, run `npm run test:browser -- --project=webkit` or substitute `firefox` or `chromium`. Check Safari on a real device and test with a screen reader during [manual review](#manual-sign-off).

The [visual](../tests/visual.spec.ts) and [scrollbar](../tests/scrollbar.spec.ts) tests compare 70 captures under [screenshots](screenshots/) with the checked-in versions. They fail on a missing baseline, changed dimensions or more than 0.05% differing pixels at Playwright's 0.15 color threshold. Inspect expected, actual and difference images under `test-results/` on failure. For deliberate changes, compare with the four originals in [references](../references/), check light and dark and record the reason. Then run `npm run screenshots:update` after the production build. Inspect the Git diff and rerun the ordinary tests before accepting the change. Never replace the original PNGs.

The [cold-load checks](../tests/performance.spec.ts) measure decoded HTML and all JavaScript resources after network idle in a fresh browser context. Limits include about 10–20% headroom over the first measurements. Read the per-chunk test attachment before raising a limit. Check whether an eagerly imported widget, extra serialized data or speculative prefetch can be deferred. Keep the library stylesheet below 12 KiB gzip in the packed consumer. These are size budgets. They do not establish interaction latency on a customer's device.

| Page | JavaScript KiB | HTML KiB |
| --- | ---: | ---: |
| Introduction | 1350 | 110 |
| Button | 1100 | 140 |
| Reader | 1400 | 30 |
| Invoices | 1270 | 65 |
| Relay entry | 1050 | 16 |

## Shared waitlist

`npm test` checks the loopback service’s role and expiry rules, conflicting mutations, validation and replay after a restart. `npm run test:consumer` unpacks the web installer and the Rezly starter outside the workspace. The [two-client checks](../tests/consumer/shared-waitlist.mjs) run the built starter on Chromium, Firefox and WebKit. They drop a reply after a successful save, expire a session, simulate an offline refresh and verify keyboard recovery. The browser contexts have no shared cookies or local storage.

`npm run test:ios` creates a separate, temporary waitlist service on an available loopback port. The simulator checks sign-in, conflicting edits, draft retention, seating and viewer access. Running the project directly in Xcode without the service skips the shared test. The verification script requires it to pass. To try the cross-platform flow by hand, follow the [two-client walkthrough](../apps/showcase/starters/README.md#share-a-list-with-the-iphone-simulator).

## Apple platforms

Use a Mac with Xcode, a downloaded iPhone simulator runtime for iOS 17 or newer, Node 24 and the checked-in generated tokens. The simulator command creates and removes its own device. It needs no developer account or signing team.

```sh
swiftc -swift-version 6 -typecheck packages/tokens/generated/TactTokens.swift
swift build --target TactExamples
swift test
npm run test:ios
```

The [native script](../scripts/test-ios.sh) checks the local ZIP and compiles the original consumer. It runs Swift tests on macOS and the iOS simulator, copies both app projects outside the repository, points them at the extracted release and runs UI tests. The tests verify actions, copyable source, validation, recovery, modal dismissal, persistence and selected accessibility checks. The pilot uses a separate test data key. View the simulator's light and dark enlarged-text captures and logs under `artifacts/ios/`.

## Manual sign-off

Record device, OS, app build, text size, appearance, tester and observed results. Start with test data only. Use the relevant product's own service integrations for a production review.

1. On a physical iPhone, use VoiceOver to open Catalog, choose Forms, submit a blank name, correct it and confirm the saved message is understandable. Return using the normal Back action. Check tab names and selected state.
2. In Feedback, retry offline loading, verify the announcement and dismiss the confirmation. In Overlays, cancel editing and confirm focus returns. Test the sheet again using an external keyboard.
3. In Rezly, add a party, seat it, relaunch, return it to Waiting and verify both totals. With VoiceOver, verify each row action includes the guest name. Repeat with larger accessibility text, dark appearance, Increase Contrast and Reduce Motion.
4. On the web, repeat the main task with keyboard only and at 200% zoom. Check at least one screen reader and the product's supported browsers. Exercise long content, failed saves and an empty search.
5. Open **Product previews** on iPhone. Adjust Folio’s bookmark with VoiceOver, cancel and then apply Ledger’s filter and finish a Relay task. Check the spoken value and the completion feedback. On supported hardware, check that a successful save feels distinct from a failed save in Rezly and that both outcomes are clear with haptics disabled.

Automated audits and successful installs cover only part of this review. Report unresolved issues and the affected user task before accepting a release for production.
