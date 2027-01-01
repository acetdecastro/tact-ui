# tact-ui 2.10.1

A design system for React and SwiftUI products. Shared tokens drive both platforms. The web showcase includes interactive guides and five product examples. The iPhone catalog includes editable examples and their Swift source.

**New in 2.10.1** — The desktop page scrollbar now matches the document canvas in WebKit dark mode. After upgrading, remove any workaround that sets the background of `body::-webkit-scrollbar`. React and SwiftUI APIs are unchanged.

## Install in a separate app

Use Node.js 24, npm 11 and Git. From your app’s root, run **one** of the commands below. npx fetches the [versioned installer](https://github.com/acetdecastro/tact-ui/tree/cli-v2.10.1) directly from GitHub. Keep the full GitHub path and tag. The npm name `tact-ui` belongs to another project.

**Upgrading to 2.10.1?** [Back up your existing skill first](MIGRATION.md#moving-from-2100-to-2101). The installer keeps matching files and refuses to overwrite changes.

### React and the agent skill

Run alongside `package.json` in an app with React 19 and React DOM 19.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --skill
```

Import `@tact-ui/react/styles.css` once in your entry file or Next.js root layout. Commit `vendor/tact-ui/2.10.1/` with your manifest and lockfile. See [First React component](#first-react-component) for an example.

### SwiftUI and the agent skill

Use Swift 6 and target iOS 16 or later.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
```

In Xcode, add `Vendor/TactUI-2.10.1` as a local package. Link `TactUI` for controls and `TactTokens` if you use tokens directly. See the [SwiftUI guide](docs/swiftui.md#install) for Swift Package Manager and examples.

### Agent skill only

If you already have tact-ui, add the skill to either project independently.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 skill install
```

All three commands install the skill and offline catalog in `.agents/skills/tact-ui/`. Start a new agent session in the project and try “Use $tact-ui to build a profile editor with validation and save feedback.”

For the library alone, omit `--skill` from either `init` command. The [CLI guide](docs/cli.md) covers dry runs, global skill installation and offline search. See the [2.10.1 release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1) for archives and checksums, [distribution](docs/distribution.md) for ZIP installation and the [changelog](CHANGELOG.md) for changes.

## Explore the project

- **Web** — Start with [the component directory](http://localhost:3000/components) or a [working sign-in pattern](http://localhost:3000/docs/sign-in-and-setup). Search for Patterns to find all nine workflows.
- **iOS** — Open [TactCatalog.xcodeproj](apps/ios/TactCatalog.xcodeproj) in Xcode. See [the SwiftUI guide](docs/swiftui.md) for TactTokens, TactUI and copyable examples.
- **New products** — Compare [versioned themes](http://localhost:3000/docs/product-themes) for Folio, Ledger, Relay and Rezly. Try the same waitlist task in [two standalone starter apps](apps/showcase/starters/README.md).
- **Agents** — [Install the skill with npx](docs/cli.md) to search the offline catalog and copy React or SwiftUI examples into a product.
- **Maintainers** — Read [the contribution and compatibility policy](CONTRIBUTING.md) and [release checks](docs/quality.md).

## Run the showcase locally

Use Node.js 24 and npm 11. The verified toolchain uses Node 24.21.0, npm 11.19.0 and macOS on Apple silicon. Run these commands from the root of a tact-ui checkout. No credentials or backend are needed.

```sh
npm ci
npm run dev
```

On [the introduction](http://localhost:3000/), drag Folio’s bookmark, select a payment month or finish Relay’s next task. These previews use local state and leave the full demos untouched. The [examples directory](http://localhost:3000/examples) links each product to the components it uses.

Press ⌘ K or Ctrl K to search guides, props, icons, tokens and appearance actions. Use ↑ and ↓ to choose a result, Enter to open it and Escape to return. Use the monitor button for system, light or dark appearance. Libraries compile before startup. TypeScript and the shared CSS watch for changes alongside Next.js. Regenerate tokens when editing the JSON.

| Surface | Local route | Try it |
| --- | --- | --- |
| Foundations | [Design tokens](http://localhost:3000/docs/design-tokens) | Inspect color pairs and type roles |
| Typography | [Sunghyun Sans](http://localhost:3000/docs/typography) | Compare the four weights and size scale |
| Scrollbars | [Layout patterns](http://localhost:3000/docs/layout-patterns#scrollbars) | Scroll across components and down the guide list, then try higher contrast |
| Iconography | [Kubai](http://localhost:3000/docs/iconography) | Change the size and stroke and enable parent-triggered motion |
| Theme customizer | [Theming](http://localhost:3000/docs/theming#customizer) | Try an accent in controls, Folio, Ledger and Relay, then copy CSS for light, dark and system appearance |
| Date entry | [DateField](http://localhost:3000/components/date-field) and [Calendar](http://localhost:3000/components/calendar) | Type a date or choose one with the arrow keys and Enter |
| Component gallery | [Components](http://localhost:3000/components) | Change the preview, open a guide and copy its source |
| Folio | [Marketing](http://localhost:3000/examples/marketing) | Drag the ribbon or focus the book and use arrow keys |
| Folio | [Reader](http://localhost:3000/examples/reader) | Log six minutes, undo, then switch to History |
| Ledger | [Overview](http://localhost:3000/examples/dashboard) | Select another month and open a payment |
| Ledger | [Invoices](http://localhost:3000/examples/invoices) | Create, filter, mark as paid, undo and export |
| Relay | [Project management](http://localhost:3000/examples/relay) | Sign in, finish the last Website launch task and undo it from Projects |

On a phone, try **Filters** in Ledger or **Filters and sort** in Relay. The three-dot menu holds saved views, columns and selection. For the native examples, open **Catalog → Product previews** in [TactCatalog](apps/ios/TactCatalog.xcodeproj). Drag Folio’s bookmark, filter Ledger invoices and complete a Relay task. Switch back to Folio to see your reading time.

### Simulate failure

Open **How it works** on Folio’s landing page or **Settings** in the reader and both Ledger views. In Relay, use **Appearance** before signing in or **Account menu → Display settings** after signing in.

Expand **Simulate failure** and choose **Error** or **Warning**. **Retry** shows a successful sync. Dismiss the notice or collapse the panel to clear it. These previews run inside the panel and leave your data and real actions unchanged.

Expand **Demo controls** to exercise real saves within the demo. **Preview loading** adds one second of animated placeholders when the reader, a Ledger view or a Relay workspace opens. Turn it off to skip the delay for that product in this tab. [Replay the Skeleton example](http://localhost:3000/components/skeleton). Choose Slow to test navigation during a write or set Next action to Warning or Error to test recovery. Empty data opens an isolated sandbox.

## Workspace features

- **Activity** — Open a book title in Folio or an invoice in Ledger to see its timeline. In Relay, open a project to see contributors, deadlines and the edit drawer.
- **Tables** — Drag a column divider or focus it and use the arrow keys. In Ledger and Relay, open Columns to reorder fields, pin one or use compact rows. Try the [DataTable guide](http://localhost:3000/components/data-table).
- **Relay** — Open workspace search with ⌘ K or Ctrl K. Use ↑ and ↓ to choose a page or project. In Tasks, save a named view with its filters, search, ordering and columns. Sign-out clears these views.
- **Ledger** — Use Filters to select customers and inclusive date bounds. A custom range replaces a month. Paid invoices use payment dates. Right-click an invoice number or open its Actions menu. On Overview, use arrow keys on the payment line and press Enter to pin an amount.
- **Folio** — In History, edit an author in place or import a local file. Imports use the supplied calendar dates, default to today and support one Undo. The sparkline summarizes up to 12 recent matching sessions, oldest first.
- **Search** — Press ⌘ / or Ctrl / to focus the search field in task lists, invoice lists and reading history. The shortcut leaves text editing alone.

The [workspace release guide](docs/workspace.md) explains storage, keyboard behavior, data formats and platform coverage.

For tooling, [llms.txt](http://localhost:3000/llms.txt) lists the guides. [tact-ui.json](http://localhost:3000/tact-ui.json) includes the version, import names, props, examples, token values, icon names and design rules. The Toast guide uses `ToastProvider` and `useToast`.

See the [screen review](docs/review.md), [design rules](DESIGN.md) and [contributor instructions](AGENTS.md).

## First React component

In plain React import the stylesheets once in your entry module. Here is a working example that can also live in a Next.js client component. For the App Router, move both stylesheet imports into `app/layout.tsx`. Keep the client directive on files that own interactions.

```tsx
"use client"

import "@tact-ui/react/fonts.css"
import "@tact-ui/react/styles.css"
import { Button, Dialog, Metric, PlusIcon, Stack } from "@tact-ui/react"

export default function Example() {
  return (
    <Stack gap="lg">
      <Metric label="Total revenue" value="₱126,000.00" />
      <Dialog
        title="New invoice"
        trigger={<Button><PlusIcon />New invoice</Button>}
      >
        <p>Choose a customer to begin.</p>
      </Dialog>
    </Stack>
  )
}
```

Only React and React DOM are peers. The package ships ESM, declarations, CSS variables, scoped component styles and explicit entry points for the components, icons and stylesheet. No Tailwind scanning or global reset is required.

The optional `@tact-ui/react/fonts.css` import registers [Sunghyun Sans](https://cho.sh/mini/sans) at 400, 500, 600 and 700. The [original WOFF2 files](https://github.com/anaclumos/sunghyun-sans/releases/tag/v1.2.0) and [OFL license](packages/react/fonts/LICENSE) ship with the React package. Your bundler serves the fonts locally. To use them for the rest of the page, set `html { font-family: var(--tact-font-sans); }`. To use your own family, omit the font import and override `--tact-font-sans` in your app.

Set a product override at the boundary. Choose density separately. Dialogs, tooltips, menus and selects portal into the nearest marked scope or fall back to the document. Keep a scoped overlay host free of clipping and transformed positioning contexts.

The [theme customizer](http://localhost:3000/docs/theming#customizer) exports both primary color pairs in one snippet. Paste it after the library styles. Change the theme attribute to `light` or `dark` to override the system setting.

```tsx
<section className="journal" data-tact-theme="system" data-tact-density="compact">
  <Example />
</section>
```

```css
.journal[data-tact-theme] {
  color: var(--tact-color-text-primary);
  background: var(--tact-color-canvas);
}

.journal[data-tact-theme="light"],
.journal[data-tact-theme="system"] {
  color-scheme: light;
  --tact-color-action-primary-background: #244634;
  --tact-color-action-primary-foreground: #ffffff;
}

.journal[data-tact-theme="dark"] {
  color-scheme: dark;
  --tact-color-action-primary-background: #7c9085;
  --tact-color-action-primary-foreground: #111111;
}

@media (prefers-color-scheme: dark) {
  .journal[data-tact-theme="system"] {
    color-scheme: dark;
    --tact-color-action-primary-background: #7c9085;
    --tact-color-action-primary-foreground: #111111;
  }
}
```

See the [Tailwind CSS guide](http://localhost:3000/docs/tailwind-css) in the local showcase for responsive layouts, component overrides and an interactive comparison of native and token utilities.

A Tailwind v4 host may add `@import "@tact-ui/tokens/theme.css";` after its Tailwind import to opt into semantic utility aliases. The alias layer includes shadcn names such as primary, muted and foreground. Skip that optional layer if the host already defines them.

### Scrollable regions

Sidebar, Drawer, Dialog, Select and other scrollable components use native scrollbars. On hover-capable devices, hovering over a region or scrolling it reveals its thumb. After scrolling, it fades out after 400ms unless hovered or dragged. Nested regions respond independently. For a custom region, add `tact-scrollbar` to the scrolling element. Use [`scrollbarRef`](packages/react/src/lib/scrollbar.ts) from `@tact-ui/react` in a client component to reveal the thumb on scroll and animate hover and press colors. CSS alone supports pointer hover with instant color changes. The ref also adds the class when a component only exposes a ref.

```tsx
<nav ref={scrollbarRef} className="chapters tact-scrollbar" aria-label="Chapters"
  style={{ maxHeight: "12rem", overflow: "auto", paddingInlineEnd: "var(--tact-scrollbar-spacing)" }}>
  {chapterLinks}
</nav>
```

**Page scrollbars are opt-in.** The [showcase layout](apps/showcase/app/layout.tsx) sets `className="tact-scrollbar"` on `html`. The desktop vertical thumb stays visible even when idle. Mount this component once inside `body` for hover and drag transitions and to reveal the horizontal thumb when scrolling sideways or approaching the bottom edge. This also handles nested `tact-scrollbar` regions, so you can omit their individual refs. React runs the cleanup on unmount.

```tsx
"use client";
import { useEffect } from "react";
import { scrollbarRef } from "@tact-ui/react";

export function DocumentScrollbar() {
  useEffect(() => scrollbarRef(document.documentElement), []);
  return null;
}
```

The [live guide](http://localhost:3000/docs/layout-patterns#scrollbars) demonstrates higher contrast on a single region. Override the following CSS variables on your scrolling element or theme.

| Variables | Defaults |
| --- | --- |
| `--tact-scrollbar-thickness`, `--tact-scrollbar-grab` | 7px visible thumb in an 11px grab area on both axes |
| `--tact-scrollbar-spacing` | 8px clearance for content |
| `--tact-color-scrollbar-thumb`, `--tact-color-scrollbar-hover`, `--tact-color-scrollbar-pressed` | Foreground at 24% opacity, mixed with 9% black on hover and 16% black while pressed |
| `--tact-duration-scrollbar`, `--tact-ease-scrollbar` | 180ms ease-in-out, instantaneous with reduced motion |
| `--tact-scrollbar-edge`, `--tact-scrollbar-delay` | 32px from the bottom edge for horizontal page scrolling and 400ms of scroll inactivity for fading thumbs |

To keep a single navigation list visible longer after keyboard scrolling, scope the delay to that list. Set both dimensions together to preserve the transparent 2px borders.

```css
.chapters.tact-scrollbar {
  --tact-scrollbar-thickness: 7px;
  --tact-scrollbar-grab: 11px;
  --tact-scrollbar-delay: 600ms;
}
```

Set `--tact-color-canvas` on `html.tact-scrollbar` to match a custom page background. Nested tracks remain transparent.

The [stylesheet](packages/react/src/styles/scrollbar.css) uses native scrollbar parts where available. Firefox controls the size and shape of its thin scrollbar. Touch and forced colors retain system styling.

## Architecture

| Location | Responsibility |
| --- | --- |
| [packages/tokens](packages/tokens/README.md) | Typed DTCG subset, alias resolution, validation, theme parity, deterministic web and Swift outputs |
| [packages/react](packages/react/src/index.ts) | Shared React source, Base UI components, Kubai boundary and scoped Tailwind compilation |
| [apps/showcase](apps/showcase/app/) | App Router routes, host theme, local Sunghyun Sans, sample data, product art and behavior |
| [apps/showcase/relay](apps/showcase/relay/) | Project and task records, simulated access, routing and the tab-scoped workspace |
| [apps/showcase/docs](apps/showcase/docs/) | Guides, live examples and source extraction from the same TSX functions |
| [tests](tests/) | Component and financial tests, browser flows, axe, screen captures and the independent package consumer |
| [references](references/) | Four original PNGs and the icon mapping, extracted from the supplied ZIP |

The root `package-lock.json` pins npm workspace resolution. React package builds preserve per-module client directives. Presentation components remain server-compatible. Shared packages have no dependency on Next.js. The demo renders server HTML before interaction and initializes persisted appearance before paint.

### Loading and data flow

- Use [GuideLink](apps/showcase/docs/GuideLink.tsx) for directories. Hover or keyboard focus starts prefetching that destination. The main example renders on the server, and **Compare states** mounts its controls on first expansion. The [search index](apps/showcase/docs/search-index.ts) builds from grouped names when search opens, so typing needs no network request.
- [Relay entry](apps/showcase/relay/Entry.tsx) resolves the tab session before loading the workspace and moves focus when the destination mounts. The workspace owns pending edits and undo. [Project and workload summaries](apps/showcase/relay/model.ts) use the same task snapshot as the lists. Preserve roster order, deadline ties and undated tasks when changing these calculations.
- [Ledger](apps/showcase/ledger/data.ts) counts invoices by issue date and receipts by payment date. The metrics and dashboard share a monthly summary. The six-month chart only needs payment totals. Customer totals are computed when the report opens.
- [DataTable](packages/react/src/components/data-table.tsx) resolves column order and resize eligibility once per layout. Rows still determine their own visible cells. Keep column arrays stable across renders when only the resize callback changes.

To compare loading costs, run `npm run build` and `npm start`. Use a fresh browser context for each route, the same viewport and an idle pointer. Record requests and decoded JavaScript bytes before interacting, then check the requests triggered by focus, expanding a comparison or signing in. The production build enables automatic prefetching.

### Source and component development

Edit [tokens.json](packages/tokens/tokens.json) and run `npm run tokens`. Keep all six deterministic outputs alongside the source. The [token guide](packages/tokens/README.md) covers the alias syntax, mapping, supported types and the generated-file policy.

Start from the public [component exports](packages/react/src/index.ts). Add shared behavior only when more than a product-specific layout is needed. Keep generated UI source under `packages/react/src/components`. When adding a public component, update the barrel, scoped styles, unit tests, guide metadata, routes and independent preview function. The [example extractor](apps/showcase/docs/source.ts) expects a standalone exported function named like `ButtonExample`. Use a separate control group when a second behavior is independent.

| Group | Public components |
| --- | --- |
| Navigation | Sidebar, NavigationGroup, Breadcrumbs, CommandPalette |
| Layout | Container, Stack, Inline, Divider, [Card](http://localhost:3000/components/card), CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter, [Collapsible](http://localhost:3000/components/collapsible), CollapsibleIndicator, [Accordion](http://localhost:3000/components/accordion), AccordionItem, AccordionTrigger, AccordionPanel, Tabs |
| Information | Text, [Kbd](http://localhost:3000/components/kbd), KbdGroup, Heading, Metric, ListRow, [Avatar](http://localhost:3000/components/avatar), AvatarGroup, Timeline, [Progress](http://localhost:3000/components/progress), Status, Notice |
| Actions | Button, IconButton, Link |
| Forms | InputGroup, FileUpload, InlineEdit, DateRangePicker, MultiSelect, Field, Label, TextInput, Textarea, NumberField, DateField, Calendar, Checkbox, Select, Autocomplete, Combobox, SegmentedControl, Switch |
| Overlays | Dialog, DialogClose, Drawer, AlertDialog, [Popover](http://localhost:3000/components/popover), PopoverClose, ContextMenu, Menu, Tooltip, TooltipProvider, ToastProvider, useToast |
| Data | DataTable, DataTableRow, ActionBar, FilterBar, FilterChip, LineChart, Sparkline, Trend, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableContainer, TableSortHead, EmptyState, Skeleton, Pagination |

### Stateful actions

`Button` and `IconButton` accept `alternate={{ when: copied, content: <CheckIcon /> }}`. The two states share one layout cell so the widest label determines the width. Only the visible content contributes to the accessible name. For a toggle, supply a stable `aria-label` and bind `aria-pressed` to the same state. For a command, confirm success when the work finishes and announce the result separately. See [Save book](http://localhost:3000/docs/getting-started#stateful-action) and [Log 5 min](http://localhost:3000/components/button).

### Foundation and registry history

The initial setup used shadcn CLI **4.24.1** in a disposable scaffold so the supplied files stayed intact. These commands describe the bootstrap. Do not reinitialize an existing checkout.

```sh
npx shadcn@latest init --help
npx shadcn@latest init --template next --base base --monorepo --preset nova --css-variables --name tact-ui --yes
cd tact-ui/apps/web
npx shadcn@latest add button input dialog --yes
npx shadcn@latest add checkbox switch select dropdown-menu tooltip --yes
```

The CLI accepts `nova` for the preset and writes `base-nova` as the style. The shared and application configurations use neutral, CSS variables and the CLI-supported Lucide scaffold setting. The template became two local packages and one app. Registry styling was replaced with scoped classes and the generated SVG sizing constraints were removed. Button, Input and Dialog are backed by Base UI, as are the composite controls. No Lucide or Radix product dependency is installed.

For future work inspect the [CLI](https://ui.shadcn.com/docs/cli) and [monorepo guidance](https://ui.shadcn.com/docs/monorepo). Run `npx shadcn@latest add -c apps/showcase separator --dry-run` to check source routing. Review diffs before replacing adapted code. Convert generated aliases to relative ESM imports with .js extensions. Use the local class helper where appropriate. Follow [Base UI composition](https://base-ui.com/react/handbook/composition) and the [Tailwind Next.js guide](https://tailwindcss.com/docs/installation/framework-guides/nextjs).

### Base UI patterns reviewed

The shadcn Base UI dry runs for all four components below resolved to `packages/react/src/components`. The implementations use the workspace class helper, tokens and Kubai adapter.

| Pattern | Fit for tact-ui |
| --- | --- |
| [Accordion](https://ui.shadcn.com/docs/components/base/accordion) | Added for grouped setup steps. Collapsible still serves a single optional panel. |
| [Kbd](https://ui.shadcn.com/docs/components/base/kbd) | Added native keyboard hints to search. Keep the action and its event handler in the owning feature. |
| [Radio Group](https://ui.shadcn.com/docs/components/base/radio-group) | A useful next addition for stacked choices with descriptions. SegmentedControl already covers short alternatives. |
| [Slider](https://ui.shadcn.com/docs/components/base/slider) | Consider for a range with separate lower and upper bounds. Keep the native range for Folio’s single bookmark. |

### Kubai

Use named exports from `@tact-ui/react` or `@tact-ui/react/icons`. Only the [adapter](packages/react/src/icons.tsx) imports provider modules. It exposes Line, Two-tone and Layered components through explicit imports with static defaults, accessible title support and a reduced-motion check. A button owns its accessible name. Use the optional parent trigger on a meaningful action.

```tsx
<Button data-kubai-trigger onClick={download}>
  <DownloadIcon motion /> Download
</Button>
```

After a registry change inspect every icon including hidden affordances, verify package exports, apply the [mapping](references/KUBAI-ICONS.md), remove redundant icon dependencies and check focus and sizing. Run the icon and external consumer checks. See [Kubai React](https://icons.kubai.design/docs/react/), [Line](https://icons.kubai.design/docs/guides/line/), [shadcn integration](https://icons.kubai.design/docs/guides/shadcn-ui/) and [license](https://icons.kubai.design/license/). The [notices](packages/react/NOTICE.md) ship with the React package.

## Verification

Install the browser engines with `npx playwright install chromium firefox webkit`. Repeat after upgrading Playwright. The full suite is `npm run verify`. It needs an available localhost port 3179 and npm access for the independent fixture. Run the [native checks](docs/quality.md#apple-platforms) separately on macOS.

| Command | Purpose |
| --- | --- |
| `npm run tokens` | Regenerate CSS, theme, ESM, declarations, manifest and Swift |
| `npm run tokens:check` | Detect drift without writing files |
| `npm run icons:check` | Check provider imports, inline artwork and glyph substitutes |
| `npm run icons:swift` | Regenerate the [SwiftUI icons](docs/swiftui.md#icons) from the shared Kubai adapter |
| `npm run lib` | Build the shared ESM, types and compiled CSS |
| `npm run lint` | Lint sources with Biome |
| `npm run typecheck` | Check the library, generated Next route types, app and tests |
| `npm run docs:check` | Check search labels and routes, report search data size and type-check copyable examples and public entry points |
| `npm test` | Token, contrast, parity, financial and React interaction checks |
| `npm run build` | Validate tokens and build packages and the production Next app |
| `npm start` | Serve the production build |
| `npm run test:browser` | After building, run the full Chromium suite and [selected flows](docs/quality.md#web) in Firefox and WebKit |
| `npm run test:consumer` | Test the npx installer, agent skill, plain React, Tailwind and the local and shared waitlists |
| `npm run screenshots:update` | Refresh the 70 browser baselines after [review](docs/quality.md#web) |
| `npm run test:ios` | Test Swift packages and both iOS apps in an isolated simulator |
| `npm run pack:local` | Write the CLI tarball, web, SwiftUI and Rezly ZIPs and their checksums to `artifacts/` |

[CI](.github/workflows/verify.yml) runs the browser comparisons on macOS, builds the release archives and runs the Swift and simulator suites. The workflow has read-only repository permissions. Local builds leave the published GitHub installer unchanged.

### Version 2.10.1

The [MIT license](LICENSE) covers tact-ui. See [third-party notices](packages/react/NOTICE.md) for bundled assets. The installed package includes an offline API and design reference at `@tact-ui/react/catalog.json`. Optional entry points are `@tact-ui/react/calendar`, `@tact-ui/react/charts` and `@tact-ui/react/data-table`.

Next.js 16.5.3, React and React DOM 19.3.1, TypeScript 7.1.2, Base UI 1.10.0, React DayPicker 9.14.0, Tailwind CSS, CLI and PostCSS adapter 4.3.5, PostCSS 8.5.35, Sunghyun Sans Std 1.2.0, Kubai Icons React 0.35.2. Tooling uses Biome 2.6.12, Vitest 5.1.2, Playwright 1.66.1 and the axe Playwright adapter 4.14.1.

All data is local. Folio starts with January 4, 2027 for server rendering, then reads the device’s local date on mount, at midnight and on window focus. It converts legacy Today and Yesterday labels to calendar dates and keeps existing dated sessions fixed. Folio stores sessions and the goal in local storage. Use Settings to restore the sample data. Ledger uses January 30, 2027 and stores created invoices and simulated payment changes in the current browser tab. If storage fails, changes stay in memory for this visit. No payments are processed. Metrics use actual payment dates and balances for the selected issue month. Outstanding includes overdue. The table count reflects the active filters and its headline metrics stay scoped to January. Sample payments settle on their issue dates.

[Relay](http://localhost:3000/examples/relay) uses 16 May 2027. Choose **Sign in** with the prefilled demo credentials or **Register** with a display name and workspace name. Both paths open a populated workspace. No account is created and no password is stored or transmitted. Projects, tasks, the sidebar preference and the latest Undo survive reloads in this tab. Signing out from the account menu clears Relay's session. If browser storage is blocked, the workspace stays in memory until reload.

In [Projects](http://localhost:3000/examples/relay?view=projects), switch between **List** and **Cards** without losing the status filter. Relay starts in List view and remembers your choice in this tab until you sign out.

Try [open tasks due today](http://localhost:3000/examples/relay?view=tasks&status=open&due=today). Completing **Approve final copy** finishes Website launch. Overview now shows two tasks due, three active projects and twelve completed tasks. Select **Undo** in the five-second [Toast](http://localhost:3000/components/toast) or choose **Undo last change** from the account menu after the message disappears.

Relay shows up to three recent confirmations. Hover over them or press F6 to expand the stack and pause their timers. Consecutive changes to the same project or task refresh its confirmation. Only the latest change offers Undo.

Expand **Reports** in the sidebar or phone drawer. [Project health](http://localhost:3000/examples/relay?view=reports&report=health) links each progress bar to its project. [Team workload](http://localhost:3000/examples/relay?view=reports&report=workload) opens each person’s outstanding tasks. In [Deadlines](http://localhost:3000/examples/relay?view=reports&report=deadlines), complete or reschedule a task and check the other two reports. With the sidebar collapsed, select the chart icon to open the report menu on the right.

See [SwiftUI portability](docs/swiftui.md) for the generated SwiftUI values, appearance and animation helpers, native icon mapping and remaining device checks.
