# Maintaining tact-ui

The design system owns tokens, reusable UI behavior and documented product patterns. A product owns its data, permissions, assets, navigation destinations and storage. Follow [the repository instructions](AGENTS.md) and [design review](DESIGN.md). Work locally unless the owner approves distribution.

## Propose a change

Start with a concrete task in a product. Copy this short proposal into the review description.

- What task benefits and which other product would reuse it?
- Which existing component or platform control gets closest? Include a composition example.
- Which public imports, inputs, events, defaults and visual states change? Show a narrow screen.
- How does it work with keyboard, touch, VoiceOver, enlarged text and reduced motion?
- What does the host app own? How will existing consumers upgrade or roll back?

Start with a copyable pattern when the reuse is a layout or a workflow. Share a primitive when the behavior needs a common contract. Use Base UI for React composites and native SwiftUI interactions on Apple platforms. Explain any platform-specific differences. A new token needs a semantic purpose that applies across components or can change independently.

## Review and approval

A maintainer owns the release decision. The reviewer for each affected platform checks the proposed API and the working example. The design reviewer inspects the changed captures, both appearances, long content and focus. A consuming app owner verifies adoption and rollback. In a one-person team the owner can perform each check and record evidence together. Record the decision, reviewer, tested versions and outstanding risks. A missing device check stays open.

## Compatibility

React and tokens share an exact version. The Swift archive uses that release number. Patch releases fix behavior without changing the contract. Minor releases add compatible APIs or opt-in themes. Reserve removal, new required arguments and incompatible defaults for a major release. Keep published product identifiers and values stable. Create a new preset such as `ledger-v2` when a brand changes.

Deprecate with a replacement in the guide and migration notes. Use TypeScript `@deprecated` or Swift `@available(*, deprecated, …)` where possible. Keep the old path working for at least one minor release and until the next major. Test both paths until removal. Record the earliest removal version in the changelog. For urgent defects the maintainer documents the risk and migration before release.

## Cut an internal release

1. Update root, showcase, React and token versions together, including exact internal dependencies. Refresh the single root lockfile, the changelog, migration notes and versioned install examples.
2. Run `npm run verify`. Review [the web budgets and native checks](docs/quality.md). Run the Swift checks and the simulator release test on a Mac. Inspect the actual applications against [the design checklist](DESIGN.md#review-before-shipping).
3. Test the previous version and the candidate in the [independent starters](apps/showcase/starters/README.md). Keep records through the upgrade. Verify an existing app still compiles unchanged.
4. Run `npm run pack:local`. Record the commit, archive filenames, SHA-256 sums and reviewer decision. Keep each accepted build immutable. Bump the version for a changed archive. Keep the previous release and its checksums available for rollback.
5. Revert an adoption by restoring the old web manifest, lockfile and vendor folder or by restoring the previous local Swift package reference. Rebuild and rerun the same task before removing the new release.
