# tact-ui · Web implementation brief · Version 2 with Kubai Icons

Act as the founding product designer and design systems engineer for tact-ui. Build a working, reusable web design system in this repository. Start by inspecting the workspace and any existing instructions. Give me a short implementation plan, then execute it, review the result visually, fix issues, and run the checks. A plan or a collection of mockups alone is incomplete.

I build independent products. I want to install tact-ui in a fresh web app, get a coherent interface quickly, and eventually bring the same design language to native SwiftUI. Optimize for one maintainer and multiple unrelated products. Use the exact name **tact-ui** throughout. Treat package scopes below as local working names. Keep the project local. Publishing packages, pushing to a remote, deploying, and building a native app are outside this assignment.

## 1. Visual direction

Use the four version 2 mockups if provided. They define hierarchy, density, type weight and composition. They are visual references, so redraw the layouts with real, selectable text and functional controls. Resolve any conflicting sample numbers from the same local data source. Let this brief govern technical decisions. The examples below are sufficient if no images are attached.

Study https://getrema.app/ and, if attached, ui_reference.mov. Look at the whole composition and the phone preview separately. Around five seconds in the recording, the calendar page turns. Notice how the binding and page edge supply character while the surrounding typography stays quiet. If either reference is unavailable, proceed from this brief and disclose what you could inspect. Create original layouts, artwork, copy, and code. Leave Rema branding, proprietary assets, and font files out of the repository.

Aim for **soft minimalism with Swiss-inspired typography, restrained depth, and selective tactile detail**. A person should understand the main value or task at a glance. Use these decisions as the visual review rubric.

- Give each screen a clear reading order. Lead with the answer or task, show context next, then supporting detail. Give one action visual priority where an action is useful.
- Use near-black ink, white space, precise alignment, and a small number of type weights. Keep text crisp. Quiet metadata still needs readable contrast.
- Leave breathing room between sections. Keep labels close to their values. Align repeated numbers to the right with tabular figures. Favor open rows and shared baselines over boxes around every item.
- Let artwork, real content, meaningful status, and selection introduce color. The hierarchy must survive grayscale. Keep a visible focus indicator even on a monochrome screen.
- Use at most one tactile focal object per view, only where it helps explain the product. A fine paper edge, contact shadow, or moving bookmark can be enough. Place product-specific artwork in the examples.
- Reserve shadows for actual elevation or physical depth. Avoid nested cards, pill-shaped everything, glass panels, decorative gradients, colorful icon tiles, gratuitous badges, and idle animation.
- Motion should explain what changed. Keep controls responsive and preserve layout stability. Provide a reduced-motion alternative for every expressive transition.
- Dark mode should preserve the same reading order through tonal separation. Revisit borders, shadows, artwork, focus, and muted text individually.

### Three contexts, one family

| Context | Composition | What to watch |
| --- | --- | --- |
| Marketing | Narrow, confident headline, short benefit, one CTA, large product demonstration | Avoid filler sections and generic feature grids |
| Consumer utility | One focal value, one useful interaction, short supporting list | Keep it usable one-handed on a phone |
| Dashboard | Compact navigation, left-aligned headings, aligned data, understated controls | Make scanning and comparison easy without shrinking essential text |

These are layout recipes. Keep density independent from theme. A compact table can sit within a spacious page. Do not create three separate component libraries.

## 2. Technical direction

Use the latest stable shadcn/ui CLI and its **Base UI** component variant, the latest stable @base-ui/react, and the latest stable Tailwind CSS as the web foundation. Use npm workspaces, one root package-lock.json, strict TypeScript, stable compatible React and Next.js App Router, and the latest stable `kubai-icons-react` as the sole product icon library. Use Tailwind in the library and showcase. Preserve a plain CSS consumption path.

### Bootstrap and verify before styling

1. Inspect the current directory, existing files, Git status, Node, npm and any local agent instructions. Work in the intended root. Preserve unrelated work and references. Avoid nesting a second tact-ui project in an existing checkout.
2. At execution time, run npm view <package> dist-tags.latest for shadcn, @base-ui/react, tailwindcss, @tailwindcss/postcss and kubai-icons-react. Verify actual stable versions, engines, peer compatibility and official docs. Run npx shadcn@latest init --help. Save the resolved versions in the lockfile for installed dependencies, and record the CLI version and initialization flags in README.md. No prereleases, --force or --legacy-peer-deps. If a real incompatibility prevents the latest stable combination, identify it and report the closest working stable combination explicitly.
3. Initialize the monorepo with the current CLI using --template next --base base --monorepo where supported. Choose a neutral palette, the Nova style if available, and CSS variables. Treat the CLI’s icon setting as a scaffolding detail. Use only a supported value in components.json and align it across workspaces. Never guess an iconLibrary enum. If the generator emits another provider, adapt its imports before using the component. Adapt scaffolding to npm workspaces. If the template assumes another package manager, scaffold the workspaces manually and use the shadcn CLI inside the configured project. Keep only one package manager.
4. Configure components.json for the app and shared React workspace with coherent aliases, style, icon library, base color and CSS paths. Direct generated reusable components to packages/react. Keep page blocks and domain code in apps/showcase. Follow the current shadcn monorepo guide for exports and paths.
5. Add Button, Input and Dialog first through the CLI. Inspect the generated Dialog source and dependency tree. Confirm @base-ui/react primitives and the Base UI style are active. Do not mix Radix primitives, asChild recipes or another headless system into this library. Use the Base UI render API when composition needs it, and native HTML where sufficient. Add the other primitives incrementally. Review generated diffs and protect custom work when updating.
6. Follow Tailwind’s current Next.js guide. For v4 use @tailwindcss/postcss, CSS-first configuration and @import "tailwindcss" in the app, @theme inline to bridge semantic variables, and explicit @source directives wherever automatic discovery misses workspace code. Avoid legacy v3 setup. Build the distributable stylesheet separately with namespaced utilities or scoped component classes and no global Preflight. Keep the shadcn semantic names mapped to generated tact-ui tokens. Keep the generated registry styling replaceable.
7. Add kubai-icons-react as a runtime dependency of packages/react. Configure the icon defaults below. Replace the generated icons and smoke-test an actual themed button and dialog in the showcase before expanding the component set. Ensure focus trapping, keyboard dismissal, portal placement and dark mode work. Check that the production build resolves shared components correctly.

Use these official references at setup time.

- https://ui.shadcn.com/docs/cli
- https://ui.shadcn.com/docs/monorepo
- https://base-ui.com/react/overview/quick-start
- https://tailwindcss.com/docs/installation/framework-guides/nextjs
- https://icons.kubai.design/docs/react/
- https://icons.kubai.design/docs/guides/shadcn-ui/
- https://icons.kubai.design/docs/guides/line/
- https://icons.kubai.design/docs/swift/
- https://icons.kubai.design/license/

### Iconography · Kubai Icons

Use one product icon library throughout the React package, showcase, docs and examples. Keep custom logos, covers, the Folio bookmark illustration and data graphics separate from the icon set. Preserve copyright and license notices. Use the standard MIT-licensed icons with built-in props. No style engine, icon-generation skill or external icon CDN is needed.

| Style | Import path | Default use |
| --- | --- | --- |
| Line | `kubai-icons-react/line` | Navigation, buttons, fields, menus, pagination, table actions and disclosure controls |
| Two-tone | `kubai-icons-react/duotone` | Occasional selected states and feature groups where a second tone communicates meaning |
| Layered | `kubai-icons-react` | One expressive detail in an empty state, onboarding or feature introduction |

- Start with Line, `currentColor`, 20 logical units and stroke width 1.75. Offer size tokens for 16, 20, 24, 32, 48 and 64. Use 16 for dense tables, 20 for controls and 24 for prominent navigation. Keep hit target size independent from the visible glyph. Inspect strokes at actual rendered sizes. Apply stroke width only to Line.
- Keep a single visual style within a control group. Use motion intentionally. Pass `trigger="none"` by default, including on navigation, chevrons, state indicators and repeated rows. For a deliberate animated action, mark the interactive element with `data-kubai-trigger` and pass `trigger="parent"` to the icon. Ensure hover, keyboard focus, touch and reduced motion remain usable. Prevent decorative toggle glyphs from changing independently of the control’s state. Derive selection from the actual control.
- Use explicit imports and a small set of named, individually exportable components or a typed helper in packages/react. Keep the provider behind this boundary and keep the public API simple. Do not bundle the full catalogue, construct an eager icon map or turn a whole page into a Client Component for an icon. Check server rendering, hydration and bundle output.
- Make the control own its accessible name. Hide decorative icons from assistive technology. Label icon-only buttons and give standalone informative icons an accessible name. Communicate status with text in addition to color.
- On every shadcn add or update, inspect generated code, map each glyph by purpose and verify actual package exports. Check dismiss buttons, submenu arrows, check marks, selects, sorting, calendar navigation and loading states. Preserve Base UI composition, refs, accessible attributes, focus behavior and state selectors. Review generated SVG sizing classes for conflicts. Remove direct `lucide-react` dependencies after conversion. Add a repeatable check that fails on stray product imports or direct dependencies. Allow CLI configuration strings and unrelated transitive tooling dependencies.
- Example for the internal defaults, using a named export and a decorative icon inside an already labeled control:

```tsx
import { Lock } from "kubai-icons-react/line"

export function LockIcon() {
  return <Lock size={20} strokeWidth={1.75} color="currentColor" trigger="none" aria-hidden="true" />
}
```

Replace literals in the actual implementation with the shared tokens. In the showcase, demonstrate one labeled icon button, a static table action and a single opt-in animated action. Include a realistic layered empty state. Do not animate every glyph.

Suggested structure, adjustable to fit existing repository conventions:

- packages/tokens — @tact-ui/tokens, canonical typed JSON, validation and deterministic generators
- packages/react — @tact-ui/react, components, public types and compiled styles
- apps/showcase — one Next.js app for foundations, interactive docs and four example routes
- tests/consumer — small external installation smoke test or reproducible script
- docs/swiftui.md — mapping, proof of portability and open native decisions
- DESIGN.md — durable visual rules and recipes
- AGENTS.md — concise instructions for subsequent Codex sessions
- README.md — setup, usage, package boundaries, test commands and release notes

Keep a single docs surface in v1. Skip Storybook, a separate icon package, a publishing pipeline, and speculative abstractions unless the implementation demonstrates a concrete need. Keep example data and product behavior out of public packages.

### Consumer contract

A consuming app should import '@tact-ui/react/styles.css' once and named components from '@tact-ui/react'. Make this work with a production build outside the monorepo, without configuring Tailwind, scanning node_modules, copying source, or importing private workspace paths. An optional Tailwind theme bridge may expose the same values as utilities.

- Ship ESM, declaration files, explicit package exports and compiled, namespaced CSS. Keep CSS imports safe from tree shaking. Avoid global resets, forced body styles, font downloads, and unscoped element selectors.
- Keep React and React DOM as compatible peers. Keep Next.js out of library dependencies. Keep presentational components server-compatible. Preserve client directives for interactive entry points and verify them in the built artifacts.
- Prefer semantic HTML, composable slots, ordinary HTML props, accessible names, refs, and className overrides. Keep variant names consistent and small. Use controlled and uncontrolled state where it improves use.
- Support system, light and dark modes with a scoped override. Ensure dialogs and menus inherit the right theme and density through portals. Avoid initial theme flash and hydration mismatches. Keep theme persistence in the host app.
- Document a minimal Next.js setup and a plain React setup. Include a small example of a product overriding one semantic token without forking the library.

## 3. Portable foundations

Use one canonical, version-controlled source of typed tokens. Prefer a documented DTCG-compatible JSON subset with aliases. Use Style Dictionary or a small well-tested transformer, whichever keeps generation simpler. Never hand-maintain parallel numeric palettes in CSS, Tailwind and Swift.

1. Define primitives for neutral and functional colors, spacing, size, radius, font weights, duration and easing.
2. Define semantic roles such as color.canvas, color.surface.raised, color.text.primary, color.text.muted, color.border.subtle, color.border.control, color.action.primary.background, color.action.primary.foreground, color.focus, and feedback foreground/background pairs.
3. Add component aliases only where they protect a meaningful independent decision. Components consume semantic values. Keep raw visual constants in foundations or documented platform mappings.
4. Generate prefixed CSS variables such as --tact-color-text-primary, typed token names and a resolved platform-neutral manifest. Include stable names, types, units and light/dark values. Validate missing references, cycles, duplicate output names, incompatible types and incomplete themes. Provide a drift check and a documented generated-file policy.

### Starting values to refine visually

| Role | Starting point |
| --- | --- |
| Canvas, primary ink, primary action | #FFFFFF, #111111, #151516 |
| Subtle surface, secondary ink, decorative line | #F7F7F7, #686868, #EBEBEB |
| Dark canvas, raised surface, primary ink, secondary ink | #0C0C0C, #171717, #F5F5F5, #ADADAD |
| Spacing | 4, 8, 12, 16, 20, 24, 32, 48, 64 logical units |
| Radius | 8, 12, 16, 24, 32, full capsule |
| Type | 12 caption, 14 label, 16 body, 20 section, 28 title, 40 metric, 48–64 display |
| Weight | 400, 500, 550, 600 |
| Motion | 120 ms press, 180 ms selection, 280 ms transition, up to 500 ms for a meaningful physical gesture |

Use Geist Variable, or Inter Variable as a fallback, bundled locally if permitted. Use the refined second mockups as the baseline. Start with 400 body and metadata, 500 buttons, page titles and metrics, 550 section headings and 550–600 marketing headlines. Use real variable weights and avoid synthetic bold. Maintain contrast as strokes get lighter. Use a 4-unit spacing base, optically aligned icons and clean capsule primary buttons. Let consumers set the family. Use relative web typography units. Try roughly -0.04em tracking and 1.05 line height for large display text, then check wrapping and clipping. Keep body tracking near normal. Use stronger borders when needed to identify controls. These values are proposals, not measurements of the reference app.

### Prove SwiftUI portability now

Keep CSS syntax, breakpoints, DOM semantics, hover and browser font stacks in the web adapter. Store layout intent, type roles, color components, motion intent and units explicitly. Document how logical spacing maps to web units and native points, how type roles map to Dynamic Type, how colors adapt to appearance, and how platform controls preserve native interaction conventions. Document how shared icon roles map to the KubaiIcons Swift package, including KubaiLineIcon, KubaiDuotoneIcon and KubaiIcon. Verify actual Swift names and deployment requirements. Show how a web action maps to a labeled SwiftUI Button, including state-driven feedback and Reduce Motion. Keep provider-specific names in platform adapters.

Generate a small Swift fixture from the same source for one spacing value, one radius, one light/dark semantic color pair, one typography role and one icon size. Test parity against resolved JSON. If a compatible Apple toolchain exists, type-check it. Otherwise clearly identify the uncompiled portion. Include one mapping from a web Button variant to a future SwiftUI ButtonStyle and explain what remains platform-specific. Defer a full Swift package, native component library and iOS showcase.

## 4. Implementation order

### Milestone A — Establish the visual baseline

Build foundations and one complete vertical slice first. Use a responsive Folio reading utility at desktop and phone sizes with a prominent reading goal, a paper bookmark, a working “Log reading” action and recent entries. Render it in both themes. Inspect actual screenshots and refine typography, spacing, tactile depth and interaction before scaling the approach. Continue autonomously after review.

### Milestone B — Extract reusable components

Implement and document a small complete set. Prefer simple compositions and recipes for one-off layouts.

| Group | Deliverables |
| --- | --- |
| Layout | Container, Stack, Inline, Divider |
| Type and information | Text, Heading, Metric, ListRow, Status |
| Actions | Button, IconButton, Link, shared icon defaults and a curated set of Kubai glyphs |
| Forms | Field with label, hint and error, TextInput, Checkbox, Select, Switch |
| Overlays | Dialog, Menu, Tooltip |
| Data | Semantic Table primitives, EmptyState, Skeleton |

Show a page header, top navigation, sorting, filtering, pagination and responsive navigation as composed examples. Keep business rules and table state in the example. Avoid a universal dashboard framework. Add a public component only if its behavior, states, API and tests are complete.

For each component document anatomy, import, short copyable usage, props, variants, accessibility, and when to use it. Show applicable rest, hover, focus-visible, pressed, selected, disabled, pending, invalid and empty states. Include long labels, missing optional content and narrow layouts. Preserve accessible names during loading and prevent duplicate actions.

### Milestone C — Build four working screens

Use original, deterministic sample data and local state. No backend, accounts, API keys or external services. Every apparent control should work.

- /examples/marketing — Folio landing page. Use the two-line headline “A little reading. / Every day.”, a black “Try Folio” action and a large realistic horizontal book edge with a red woven ribbon on white. Render the slash as a line break. Use one clear promise, one CTA that opens the working demo, and an interactive product preview. Let the product demonstrate the benefit.
- /examples/reader — Folio Today. Center “24 min” above “of 30 min today” for the initial state. Position the red bookmark at 80% across the book and move it with progress. Include a “Log reading” action, session rows with covers, and Today and History navigation. Validate a positive reading duration, update the total and history, and allow undo. Animate the bookmark in response. Show an empty state and a completed goal.
- /examples/dashboard — Ledger Overview. Show horizontal navigation, a working month picker, New invoice action, three unboxed peso metrics, six-month payments line chart, breakdown of paid, pending and overdue invoices, and recent payments. Offer chart values in accessible text or a table. Link to invoice details. Use a working local creation flow shared with the invoice list.
- /examples/invoices — Ledger Invoices. Use the same navigation, metrics, currency formatting, status meanings, filters where applicable, and shared dataset as Overview. Create an invoice workspace with realistic PHP amounts, customer names, dates and statuses. Include working search, status filter, amount/date sorting, pagination, invoice details and a resettable no-results state. Use an aligned table on desktop and an intentional narrow-screen layout retaining key actions. Make the scope of any totals clear.

On Ledger, keep the metric order consistent across routes. State whether outstanding includes overdue balances. Compute totals, charts, counts and rows from one deterministic fixture using a fixed reference date and integer centavos. All visible navigation items must work. Omit unrelated pages and placeholder controls.

The examples must visibly belong together even with different content. Review them side by side. If every layout looks like the same stack of rounded rectangles, revisit the composition.

### Milestone D — Make the system easy to adopt

Build a navigable showcase with foundations, component pages, light/dark/system controls, density examples, live previews and accessible code snippets. Make the first page useful to a developer in under a minute. Include install steps, a working first component and links to the four screens. Distinguish local tarball installation from hypothetical future registry usage.

Include an interactive iconography page with a curated sample of all three styles, size and stroke controls where applicable, motion off by default, an opt-in preview, light and dark examples, accessible usage and copyable imports. Explain how to add an icon safely after a shadcn update.

Write DESIGN.md with visual principles, token conventions, density rules, examples of good and poor usage, and a review checklist. Write AGENTS.md directing future agents to read DESIGN.md, search existing components first, enforce the Kubai import boundary after every registry change, avoid editing generated files, add tokens at the source, and verify visual and accessibility changes. Include the actual repository commands.

## 5. Verification and acceptance

Provide repeatable root scripts for development, token generation/checks, lint, type-check, unit tests, production build, browser tests and consumer verification. Document their exact names. Use a clean install and run the full sequence.

- Test token resolution and invalid inputs, component interactions and keyboard behavior. Use Vitest and Testing Library or an equivalent compatible setup.
- Use Playwright and axe or equivalent for representative browser flows. Check Tab order, visible focus, Escape, focus restoration, dialog containment, menus, labels, error announcements and reduced motion manually as well. Aim for WCAG 2.2 AA. Automated scans alone cannot establish conformance.
- Verify 4.5:1 contrast for normal text, 3:1 for large text and required interface boundaries, and usable touch targets. Prefer 44 CSS px for touch controls. Check zoom at 200%, long content and keyboard-only use.
- Inspect all four screens in light and dark at 390, 768 and 1440 CSS px. Check at 320 px for overflow. Capture repeatable screenshots with stable data and fonts. Inspect for clipping, washed-out text, weak hierarchy, awkward wrapping, stray scrollbars, alignment, and oversized whitespace. Fix issues and rerun affected checks.
- Pack the actual packages using npm pack. Install the tarballs in a clean fixture outside workspace resolution, including any required local token dependency. Build and render a styled button, a themed metric and an interactive dialog. Verify types, CSS, fonts, focus and theme inheritance. Check one fixture with no Tailwind at all, and verify that an existing Tailwind app can import the library without CSS leaking into unrelated controls. Ensure no hidden workspace dependency or unpublished registry dependency is required.
- Test icon-only button names, keyboard operation, static defaults, reduced motion, focus restoration, and one opt-in animation in a real browser. Check the external consumer build renders the icons in both themes. Inspect dependency and bundle reports for unexpected providers and the full catalogue. Include the icon check in root verification.
- Run generation twice and confirm stable output. Confirm the Swift sample and web output trace back to the same semantic roles. Report actual native verification separately.

## 6. Completion report

Finish with the working implementation and a concise summary. Include resolved dependency versions, the chosen CLI setup, icon audit results, the launch command, local routes, key files, installation example, screenshots or preview locations, tests run and outcomes, design decisions made during visual review, any limitations and the smallest next step for SwiftUI. Separate tested behavior from assumptions. Do not claim a command passed if it could not run.

If the workspace imposes a genuine blocker, complete independent work and explain the exact remaining issue. Make reasonable reversible decisions without waiting for routine confirmation. Keep the system small enough that I can understand and maintain it myself.
