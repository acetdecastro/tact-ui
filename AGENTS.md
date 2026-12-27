# Working in tact-ui

Read [DESIGN.md](DESIGN.md) before implementing UI. Keep the original [handoff](tact-ui-handoff-v2.md), ZIP and extracted [references](references/) intact. Keep the project local unless the user authorizes distribution.

- Inspect `packages/react/src` and the component guides first. Compose existing components. Keep domain state, fixtures, product artwork, Next.js and persistence inside `apps/showcase`.
- Use npm workspaces with one root lockfile, strict TypeScript and stable compatible versions. Use the local Next.js docs referenced by `apps/showcase/AGENTS.md`.
- Use semantic tokens. Edit `packages/tokens/tokens.json`, run `npm run tokens`, and review the diff including all generated adapters. Never hand-edit `packages/tokens/generated`, React dist or .next. Document any optical exception in the product context.
- Keep reusable primitives on Base UI. Check shadcn additions with `npx shadcn@latest add -c apps/showcase <name> --dry-run`. Verify source routing, then inspect the actual diff. Preserve our API, render composition, client boundaries, refs, focus behavior, styles and names.
- Only `packages/react/src/icons.tsx` may import Kubai. Replace generated glyphs, remove stray provider dependencies and conflicting SVG sizing, preserve notices and run `npm run icons:check`. Do not add Radix or another headless system.
- Keep both appearances, independent density, reduced motion, native semantics, useful empty states and narrow layouts working. Follow the DESIGN review checklist. Compare current screenshots with the original four PNGs and review intentional changes before accepting new visuals.
- Add tests and a live, copyable guide when extending the public API. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:browser`. Run `npm run test:consumer` for package changes. The full command is `npm run verify`. After token changes also type-check the Swift fixture on macOS using the command in [docs/swiftui.md](docs/swiftui.md).
