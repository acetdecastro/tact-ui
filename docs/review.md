# Visual review and verification

These are full-page Chromium screenshots of the local production app. Open any width to see the unscaled capture. After `npm run build`, run `npm run test:browser` to compare against the files in [screenshots](screenshots/). Follow [the review procedure](quality.md#web) before using `npm run screenshots:update`.

## Showcase captures

| Screen | Appearance | 320 | 390 | 768 | 1024 | 1440 |
| --- | --- | --- | --- | --- | --- | --- |
| [Folio landing](../references/01-folio-landing.png) | light | [320](screenshots/marketing-320-light.png) | [390](screenshots/marketing-390-light.png) | [768](screenshots/marketing-768-light.png) | [1024](screenshots/marketing-1024-light.png) | [1440](screenshots/marketing-1440-light.png) |
| [Folio landing](../references/01-folio-landing.png) | dark | [320](screenshots/marketing-320-dark.png) | [390](screenshots/marketing-390-dark.png) | [768](screenshots/marketing-768-dark.png) | [1024](screenshots/marketing-1024-dark.png) | [1440](screenshots/marketing-1440-dark.png) |
| [Folio reader](../references/02-folio-reader.png) | light | [320](screenshots/reader-320-light.png) | [390](screenshots/reader-390-light.png) | [768](screenshots/reader-768-light.png) | [1024](screenshots/reader-1024-light.png) | [1440](screenshots/reader-1440-light.png) |
| [Folio reader](../references/02-folio-reader.png) | dark | [320](screenshots/reader-320-dark.png) | [390](screenshots/reader-390-dark.png) | [768](screenshots/reader-768-dark.png) | [1024](screenshots/reader-1024-dark.png) | [1440](screenshots/reader-1440-dark.png) |
| [Ledger invoices](../references/03-ledger-invoices.png) | light | [320](screenshots/invoices-320-light.png) | [390](screenshots/invoices-390-light.png) | [768](screenshots/invoices-768-light.png) | [1024](screenshots/invoices-1024-light.png) | [1440](screenshots/invoices-1440-light.png) |
| [Ledger invoices](../references/03-ledger-invoices.png) | dark | [320](screenshots/invoices-320-dark.png) | [390](screenshots/invoices-390-dark.png) | [768](screenshots/invoices-768-dark.png) | [1024](screenshots/invoices-1024-dark.png) | [1440](screenshots/invoices-1440-dark.png) |
| [Ledger overview](../references/04-ledger-overview.png) | light | [320](screenshots/dashboard-320-light.png) | [390](screenshots/dashboard-390-light.png) | [768](screenshots/dashboard-768-light.png) | [1024](screenshots/dashboard-1024-light.png) | [1440](screenshots/dashboard-1440-light.png) |
| [Ledger overview](../references/04-ledger-overview.png) | dark | [320](screenshots/dashboard-320-dark.png) | [390](screenshots/dashboard-390-dark.png) | [768](screenshots/dashboard-768-dark.png) | [1024](screenshots/dashboard-1024-dark.png) | [1440](screenshots/dashboard-1440-dark.png) |
| [Relay overview](http://localhost:3000/examples/relay) | light | [320](screenshots/relay-overview-320-light.png) | [390](screenshots/relay-overview-390-light.png) | [768](screenshots/relay-overview-768-light.png) | [1024](screenshots/relay-overview-1024-light.png) | [1440](screenshots/relay-overview-1440-light.png) |
| [Relay overview](http://localhost:3000/examples/relay) | dark | [320](screenshots/relay-overview-320-dark.png) | [390](screenshots/relay-overview-390-dark.png) | [768](screenshots/relay-overview-768-dark.png) | [1024](screenshots/relay-overview-1024-dark.png) | [1440](screenshots/relay-overview-1440-dark.png) |

Relay’s sign-in is shown on [desktop in light](screenshots/relay-entry-1440-light.png) and [dark](screenshots/relay-entry-1440-dark.png) and on [phone in light](screenshots/relay-entry-390-light.png) and [dark](screenshots/relay-entry-390-dark.png).

Compare the featured task on Overview with the [project summary on desktop](screenshots/relay-detail-1440-light.png) and [phone](screenshots/relay-detail-390-light.png). In dark mode, check the outline and progress bar on [desktop](screenshots/relay-detail-1440-dark.png) and [phone](screenshots/relay-detail-390-dark.png). The project title and description stay together when Edit project wraps below them.

In [Projects](http://localhost:3000/examples/relay?view=projects), switch between List and Cards with a status filter selected. The cards use two columns on desktop in [light](screenshots/relay-project-cards-1440-light.png) and [dark](screenshots/relay-project-cards-1440-dark.png), and one on phones in [light](screenshots/relay-project-cards-390-light.png) and [dark](screenshots/relay-project-cards-390-dark.png). The pencil opens the editor independently of the project link.

See Relay’s nested Reports navigation in [light](screenshots/relay-reports-1440-light.png) and [dark](screenshots/relay-reports-1440-dark.png). Open [Project health](http://localhost:3000/examples/relay?view=reports&report=health), fold the group, then collapse the sidebar. Use the chart icon to switch to Team workload and expand the sidebar to check the current link.

The Folio and Ledger links in the first column open the original PNGs. The documentation introduction has separate [desktop](screenshots/introduction-1440-light.png) and [phone](screenshots/introduction-320-dark.png) previews. The installation panel now groups GitHub commands by React, SwiftUI and skill-only installs. The expanded React panel includes the stylesheet imports, which makes both introduction captures taller.

The [light](screenshots/scrollbar-light.png) and [dark](screenshots/scrollbar-dark.png) component gallery captures show the sidebar beside an open Select. Check that only hovered, dragged or recently scrolled regions reveal their thumbs. In [Layout patterns](http://localhost:3000/docs/layout-patterns#scrollbars), move between the horizontal component links and vertical guide list, try higher contrast, then drag outside the list and release. The thumb should stay 7px thick in an 11px grab area where native scrollbar parts are available. Check that the vertical page thumb stays visible at rest. Repeat with reduced motion, forced colors and touch.

The Display settings dialog keeps its controls sharp over a softly blurred page in [light](screenshots/dialog-light.png) and [dark](screenshots/dialog-dark.png) mode. The tests check the blur, compare pixels at the viewport edge with the dimmed canvas, click that edge to dismiss the dialog and check that the header stays in place. Opening invoice details from a menu also exercises a page that already has scrolling locked.

In the [Folio reader](http://localhost:3000/examples/reader), saving a corrected reading session used to shrink the dialog and leave it visible after the backdrop had cleared. The panel now keeps its height and fades with the backdrop in 120 ms. It stops accepting input when dismissal starts. Opening still takes 180 ms. Both durations drop to zero with reduced motion.

## Decisions after comparison

- **Folio** keeps the original page block and ribbon proportions. A stationary hint above the book gives way to the minute count on interaction. The reading date uses the Folio preset’s serif face. A small chevron distinguishes book links from author names in the session list.
- **Ledger** keeps the original desktop column alignment and totals. Pine connects payments received to the paid segment of the chart. At 390px, the first invoice starts about 170px higher because the totals take fewer lines and secondary commands share one menu. Search and sort remain visible.
- **Relay** uses indigo on the active assignee and progress bar. Completing the last task turns the bar green after the save. The featured card keeps the completed task available to reopen. Choose **Next task** to move on when more work is due today. The folder returns in the empty workspace beside **New task**.
- **Introduction** uses the same product accents as the demos and identifies both React and SwiftUI. The muted previews behind Display settings reflect these changes in both appearances.

- **Buttons** intentionally depart from the original primary capsules. Button and IconButton use 8, 12 and 16px corners by size. Folio’s large Log reading action uses 16px to balance its larger label and icon. The small invoice controls use 8px. Primary and destructive actions catch the light along the top, with a shaded lower edge on dark surfaces. Secondary controls keep a visible border. Ghost controls remain flat.
- **Theme checks** cover both primary and secondary buttons in the [customizer](http://localhost:3000/docs/theming#customizer). Check Sharp, Crisp, Round and Soft at 320px and desktop widths. Default controls should measure 4, 6, 12 and 16px respectively. Open a dialog inside the preview and compare it with the saved display preference outside. Check that the selection survives navigation between Folio, Ledger and Relay. Circular and pill shapes stay fixed. Check the contrast of both ends of the gradient and the hover fill, plus the focus outline and press feedback with reduced motion and forced colors.

- **Typography** uses the original Sunghyun Sans Std web fonts. The 320px documentation headline has a 1.875rem minimum to keep the two phrases on separate lines. Chromium reported Sunghyun Sans for Ledger’s peso sign, the shortcut key symbols and all four samples in the [typography guide](http://localhost:3000/docs/typography).
- **Folio reader** established the scale. The desktop metric uses slightly looser tracking after the first preview. The ribbon begins at 80% for 24 of 30 minutes. It stays tucked inside the book at either end, while the progress semantics reflect the true amount. The paper edge, woven fabric and three little covers are original SVG artwork. On phones, a second navigation row leaves room for the brand and Settings. Session times move below the author and Undo stays in flow.
- **Folio marketing** keeps the same physical object, with a thicker page block and longer ribbon tail. Sunghyun Sans Medium at −0.04em tracking keeps the two-line promise intact down to 320px. The book doubles as a keyboard and pointer preview. Both reader links preserve link semantics.
- **Relay** uses a textured folder with a paper checklist on the entry screen. The workspace uses unboxed totals, a segmented progress bar and a daily queue. At phone widths a Drawer replaces the collapsible sidebar. The task list keeps its table structure and stacks the row details.
- **Ledger** shares navigation, metrics and invoice records across both views. Shapes mark customers without coloring entire rows. Borders on necessary controls are stronger than the faint outlines in the mockups. The month stays visible on the overview. A short note explains the scope of the totals. On phones the sort controls stay available above the invoice rows.
- **Data reconciliation** keeps the mockup’s ₱126,000 paid, ₱84,500 outstanding and ₱12,000 overdue. The outstanding figure includes the overdue amount. With 24 records and a payment in each of the prior five months, January contains 19 invoices. Twelve are paid, six are pending and one is overdue. The donut, legend and payment line use the same integer-centavo records. Dates are consistent with January 30, 2027.
- **Interaction** follows the restrained page turn around five seconds into the supplied recording. A single object moves in response to the task. The typography and layout stay in place. The [Rema site](https://getrema.app/) and the recording informed this review. No Rema assets, fonts or recording were added to the app. The original movie remains in Downloads.
- **Stateful actions** keep the target in place. In Chromium, [Save book](http://localhost:3000/docs/getting-started#stateful-action) stayed at 140 × 44 CSS pixels after activation. With the pointer still over Saved, text contrast rose from 1.41 to 14.30 in light mode and from 1.23 to 13.17 in dark mode. In Chromium, Firefox and WebKit we checked the checkmark drawing, the plus returning and keyboard focus through the [logging example](http://localhost:3000/components/button).

## Version 2.4 review

- The four reference compositions retain the established differences above. The new introduction uses working product previews, and dialog and scrollbar captures reflect the updated documentation shell. The release passed all 70 approved comparisons.
- The four product presets are opt-in. The [theme guide](http://localhost:3000/docs/product-themes) demonstrates inherited appearance in overlays. Check the switch thumb with forced colors and enlarge text at 320px. The label and surrounding actions should still fit.
- The local production checks passed 17 token tests, 92 unit tests and 201 Chromium tests. The 87 standalone examples include all eight product patterns. Packed CSS was 11,490 bytes gzip. All five page budgets passed. Plain React and Tailwind consumers installed from local tarballs.
- The waitlist compiled from the extracted starter outside the workspace. The web upgrade from 2.3.0 retained waiting and seated parties. WebKit and Firefox also passed the add, reload, seat and return workflow, with layout checks in both appearances at the five review widths.
- The original Swift examples compiled unchanged against the previous source package and the 2.4 archive. The package passed 13 tests on macOS and the iOS simulator. The iPhone catalog and waitlist launched on a paired iPhone using existing signing. The waitlist toolbar uses a labeled plus action to keep the action compact at larger text sizes. Automated UI checks cover the accessible name, error feedback and persistence.
- Hands-on VoiceOver review remains pending. The starter stores local test data. Real identity, network, billing and upload integrations belong to each consuming product. See [the manual checklist](quality.md#manual-sign-off) before production sign-off.

## Version 2.0 review

- Open the Relay palette with Ctrl K. Choose a project with the keyboard. Expand and collapse the sidebar and check that labels never wrap during the transition.
- Restore a saved view after reload. Sign out of Relay and confirm that another session cannot restore the previous views.
- On Ledger, tab to the first payment point, press End and inspect the latest value. Check that month labels stay horizontal at 320px. Export a customer selection with an inclusive date range.
- In Folio, import a valid and an invalid file. Check that an invalid record cancels the entire import. Change an author, cancel with Escape and save with Enter.
- Compare keyboard and touch behavior against the [workspace release guide](workspace.md). Automated axe scans supplement manual inspection and do not establish accessibility conformance.

## Version 1.5 review

- In the [ActionBar guide](http://localhost:3000/components/action-bar), select two payments, show the total and clear the selection. Check focus and reduced motion.
- In Ledger, select some invoices, then select the page. Check the mixed checkbox, CSV contents and page changes. Hide a date column and restore it.
- In Relay, enter selection mode. Verify that checking a task leaves its status unchanged. Use Assign and Status, then undo each change. Escape closes an open menu before it exits selection.
- In Folio History, remove selected sessions and check that Undo restores the original records and daily total.

## Version 1.4 review

- In the [Table guide](http://localhost:3000/components/table), sort by Customer and Paid using the keyboard. Check that only the active header announces its direction.
- In Ledger, filter invoices and compare the count with the exported rows. Reset filters and check that the search field receives focus.
- In Relay, search by project, sort by due date and resize to 320px. Reverse the order with the mobile selector. Undated tasks should stay last. Check the project detail view keeps the search within its project.
- In Folio History, search by author, sort by duration and undo a removal. Return to Today and check the original order and total.
- Chromium layout checks covered the three views at 320, 390, 768, 1024 and 1440 CSS pixels in both themes and densities.

## Version 1.3 review

- Select February 29, 2028 with the keyboard, then clear the date. Check that Escape closes only the calendar inside a dialog.
- In Ledger, verify the invoice issue date is selectable and earlier days are disabled. In Relay, save a task with no deadline.
- Build the [SwiftUI examples](../apps/swift-examples/Examples.swift) and run the package tests.

## Version 1.2 review

- In the Avatar guide, change the display name, then clear it. Check that the circle stays in place. In Relay, check the account name with both sidebar widths.
- Compare the segmented and continuous tracks in the Progress guide. Log six minutes in Folio and finish a project in Relay. Undo each change and check the displayed count and accessible value together.
- Toggle Reports in Relay using Enter and Space. Check that closing the panel removes its links from the tab order. The collapsed sidebar retains the menu on the right.
- Open How it works in Folio, Reports and Settings in Ledger, and Appearance on Relay’s sign-in screen. Check that the page remains available and Escape returns to the trigger.

## Version 1.1 review

- **Project work.** Sign in to Relay and open the three tasks due today. Finish Approve final copy, verify Website launch is complete and undo from Projects. Try registration from a saved link, add an empty project, assign a task, move it to a different project and check both counts. Refresh, sign out and go Back.
- **Reading and payments.** Log a custom title and author in Folio. Reload or open another tab, remove a session, undo it and cancel a reset. In Ledger, filter to an overdue invoice and mark it paid. Check the remaining page, balances, chart, recent payments, invoice details and CSV. Undo returns the payment and restores the filtered page.
- **Search.** Search for `Dialog finalFocus`, a CSS variable or an icon import. A native fragment link highlights the token or icon and makes it the keyboard starting point. Switching appearance leaves the current page in place.
- **Theme boundaries.** Change appearance and density inside a preview and open an overlay. The preview’s contents and portalled controls share the local theme. The site header retains its own appearance. Try completing the Relay task, then test the exported CSS against both system appearances and explicit light and dark overrides.
- **Form values.** Choose either Forma Studio office in Combobox and check the submitted ID. The archived item stays disabled. In Relay, move a task to a different project and undo it.
- **Feedback.** Compare successful and failed syncs in the Toast guide. Expand the stack by pressing F6. Confirm the text describes each outcome and the failed sync has no stale Details action.
- **Motion.** Only the indicator moves between tabs. The outgoing panel immediately leaves layout. The tooltip checks wait for all closing tips to disappear, including the brief overlap between sequential triggers.

## Earlier verification history

- The token drift check, icon boundary check, Biome, strict TypeScript checks and Next production build completed. Two generations produced identical bytes in all six token outputs.
- Twelve token tests covered aliases, malformed inputs, missing themes, collisions, deterministic output, adapter parity and contrast. The unit tests cover components, payment calculations, brand colors and Relay’s workspace and session behavior.
- The Playwright tests cover the five examples, documentation, local font loading, stateful actions, scrollbar interaction, keyboard and touch interaction, theme persistence, reduced motion, error messages, empty states, menu and dialog focus, clipboard, downloads, server HTML, hydration and responsive layouts. The suite includes axe checks on the main pages, all component guides, an invalid dialog and both themes of the examples at 390 and 1440 pixels. No violations were reported by those scans.
- An earlier axe scan caught low text contrast during the opening transition of a dialog. The backdrop now fades while the controls stay opaque. Eight additional scans during opening, four per theme, found no violations.
- All 42 component snippets, Save book, two installation examples and four icon examples were checked as standalone TSX. The preview and copyable code use the same source functions.
- In Chromium, Firefox and WebKit, the four new guides and the Folio, Ledger and Relay popovers fit 320, 390, 768, 1024 and 1440 CSS pixels in both themes. Keyboard checks covered toggling steps and sections, opening popovers and returning focus with Escape.
- Chromium, WebKit and Firefox checks covered the two [Card examples](http://localhost:3000/components/card) and both Relay cards at five widths in light and dark modes, with comfortable and compact density. Completing a task, undoing it and opening the project preserved focus and navigation. At 200% Chromium zoom, the guide, Overview and Project detail fit both 320 and 720 CSS pixels.
- In a separate local Chrome profile, actual 200% browser zoom produced 720 and 320 CSS pixel widths. The original 56 content routes reflowed without document overflow at both widths. Relay’s entry, Overview, navigation drawer, Projects, Tasks and task editor also fit at both zoomed widths. In an earlier review, a narrow invoice-number focus ring extended beyond the left edge. After reducing the horizontal hit-area extension, its left edge measured 8px inside the viewport and the 2px focus outline was visible.
- The independent fixture checked archive integrity, installed the ZIP in a clean temporary directory, removed the extracted release and ran a clean offline reinstall from the lockfile. It type-checked, built and exercised both hosts in Chromium. The plain CSS build had no Tailwind installation. A second build used Tailwind. Both kept unrelated controls unchanged, loaded Sunghyun Sans Medium, inherited scoped theme, font overrides and density through Dialog and Popover, and retained only the eight icons used by the example.
- Apple Swift 6.1.2 type-checked [the generated adapter](../packages/tokens/generated/TactTokens.swift) and the [SwiftUI example](swiftui.md) in strict Swift 6 mode. The parity checks cover 81 non-palette tokens, including 28 pairs of semantic colors.

## Scope of earlier checks

The main browser suite uses Chromium on macOS with emulated touch and color preferences. Relay’s 15 interaction tests also passed in WebKit and Firefox. Additional checks in those browsers covered keyboard search, fragment destinations, scoped appearance, suggestion fields and focus return. An earlier pass also checked sidebar wheel scrolling, Home and End inside Select and scrolling a long dialog. Firefox used the standard themed color fallback. Its headless runner hid the thumb, so its exact appearance was not inspected. Before shipping a specific product, repeat the task flows on physical devices with VoiceOver and in the target browser matrix. The checks here do not establish formal WCAG conformance. There is no remote storage or payment service.
