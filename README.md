# tact-ui

A local design system for independent React products. One set of portable tokens, a framework-independent React package and a Next.js application with interactive guides and four product examples.

## Start here

Use Node.js 24 and npm 11. The verified toolchain uses Node 24.21.0, npm 11.19.0 and macOS on Apple silicon. Run commands from this directory. No credentials or backend are needed.

```sh
npm ci
npm run dev
```

Open [the introduction](http://localhost:3000/). Press ⌘ K or Ctrl K to search. Use the monitor button for system, light or dark appearance. Libraries compile before startup. TypeScript and the shared CSS watch for changes alongside Next.js. Regenerate tokens when editing the JSON.

| Surface | Local route | Try it |
| --- | --- | --- |
| Foundations | [Design tokens](http://localhost:3000/docs/design-tokens) | Inspect color pairs and type roles |
| Typography | [Sunghyun Sans](http://localhost:3000/docs/typography) | Compare the four weights and size scale |
| Scrollbars | [Layout patterns](http://localhost:3000/docs/layout-patterns#scrollbars) | Scroll through the guide links or drag the thumb |
| Iconography | [Kubai](http://localhost:3000/docs/iconography) | Change the size and stroke and enable parent-triggered motion |
| Component gallery | [Components](http://localhost:3000/components) | Change the preview, open a guide and copy its source |
| Folio | [Marketing](http://localhost:3000/examples/marketing) | Drag the ribbon or focus the book and use arrow keys |
| Folio | [Reader](http://localhost:3000/examples/reader) | Log six minutes, undo, then switch to History |
| Ledger | [Overview](http://localhost:3000/examples/dashboard) | Select another month and open a payment |
| Ledger | [Invoices](http://localhost:3000/examples/invoices) | Create, search, filter, sort, paginate, inspect and export |

See the [screen review](docs/review.md), [design rules](DESIGN.md) and [contributor instructions](AGENTS.md).

## Install in a separate app

These packages are local and unpublished. Produce the two tarballs in `artifacts/` with `npm run pack:local`. In another React 19 project use both paths in one install so npm resolves the token dependency locally.

```sh
npm install /path/to/tact-ui/artifacts/tact-ui-tokens-0.1.0.tgz /path/to/tact-ui/artifacts/tact-ui-react-0.1.0.tgz
```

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

```tsx
<section className="journal" data-tact-theme="system" data-tact-density="compact">
  <Example />
</section>
```

```css
.journal {
  --tact-color-action-primary-background: #244634;
  --tact-color-action-primary-foreground: #ffffff;
  color: var(--tact-color-text-primary);
  background: var(--tact-color-canvas);
}
```

A Tailwind v4 host may add `@import "@tact-ui/tokens/theme.css";` after its Tailwind import to opt into semantic utility aliases. The alias layer includes shadcn names such as primary, muted and foreground. Skip that optional layer if the host already defines them.

### Scrollable regions

Select, Menu and Dialog reveal their scrollbars while scrolling or hovering directly over the scrollbar. The thumb fades out when the list is idle, even with the pointer over an item. In a React 19 client component, add the `tact-scrollbar` class and [`scrollbarRef`](packages/react/src/lib/scrollbar.ts) to the element that scrolls. Use the class alone to keep a persistent thumb. Set dimensions and overflow where the content is laid out.

```tsx
import { scrollbarRef } from "@tact-ui/react"

<nav ref={scrollbarRef} className="tact-scrollbar" aria-label="Chapters"
  style={{ maxHeight: "12rem", overflow: "auto" }}>
  {chapterLinks}
</nav>
```

The host page keeps its own scrollbar by default. For the same behavior across the viewport add `tact-scrollbar` to `html` and bind the ref in an [effect](apps/showcase/components/PageScrollbar.tsx). The page uses the actual scrollbar area for hover detection. Keyboard navigation reveals the thumb when it scrolls the content. Each region tracks its own activity. Reduced motion removes the animation.

The [stylesheet](packages/react/src/styles/scrollbar.css) uses the current theme’s `--tact-color-scrollbar-thumb`, `--tact-color-scrollbar-hover` and `--tact-color-scrollbar-pressed`. Firefox uses a thin native scrollbar with a themed thumb. Touch and forced-color modes retain system styling.

## Architecture

| Location | Responsibility |
| --- | --- |
| [packages/tokens](packages/tokens/README.md) | Typed DTCG subset, alias resolution, validation, theme parity, deterministic web and Swift outputs |
| [packages/react](packages/react/src/index.ts) | Shared React source, Base UI components, Kubai boundary and scoped Tailwind compilation |
| [apps/showcase](apps/showcase/app/) | App Router routes, host theme, local Sunghyun Sans, sample data, product art and behavior |
| [apps/showcase/docs](apps/showcase/docs/) | Guides, live examples and source extraction from the same TSX functions |
| [tests](tests/) | Component and financial tests, browser flows, axe, screen captures and the independent package consumer |
| [references](references/) | Four original PNGs and the icon mapping, extracted from the supplied ZIP |

The root `package-lock.json` pins npm workspace resolution. React package builds preserve per-module client directives. Presentation components remain server-compatible. Shared packages have no dependency on Next.js. The demo renders server HTML before interaction and initializes persisted appearance before paint.

### Source and component development

Edit [tokens.json](packages/tokens/tokens.json) and run `npm run tokens`. Keep all six deterministic outputs alongside the source. The [token guide](packages/tokens/README.md) covers the alias syntax, mapping, supported types and the generated-file policy.

Start from the public [component exports](packages/react/src/index.ts). Add shared behavior only when more than a product-specific layout is needed. Keep generated UI source under `packages/react/src/components`. When adding a public component, update the barrel, scoped styles, unit tests, guide metadata, routes and independent preview function. The [example extractor](apps/showcase/docs/source.ts) expects a standalone exported function named like `ButtonExample`. Use a separate control group when a second behavior is independent.

| Group | Public components |
| --- | --- |
| Layout | Container, Stack, Inline, Divider |
| Information | Text, Heading, Metric, ListRow, Status |
| Actions | Button, IconButton, Link |
| Forms | Field, Label, TextInput, Checkbox, Select, Switch |
| Overlays | Dialog, Menu, Tooltip |
| Data | Table, TableHeader, TableBody, TableRow, TableHead, TableCell, EmptyState, Skeleton, Pagination |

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

### Kubai

Use named exports from `@tact-ui/react` or `@tact-ui/react/icons`. Only the [adapter](packages/react/src/icons.tsx) imports provider modules. It exposes Line, Two-tone and Layered components through explicit imports with static defaults, accessible title support and a reduced-motion check. A button owns its accessible name. Use the optional parent trigger on a meaningful action.

```tsx
<Button data-kubai-trigger onClick={download}>
  <DownloadIcon motion /> Download
</Button>
```

After a registry change inspect every icon including hidden affordances, verify package exports, apply the [mapping](references/KUBAI-ICONS.md), remove redundant icon dependencies and check focus and sizing. Run the icon and external consumer checks. See [Kubai React](https://icons.kubai.design/docs/react/), [Line](https://icons.kubai.design/docs/guides/line/), [shadcn integration](https://icons.kubai.design/docs/guides/shadcn-ui/) and [license](https://icons.kubai.design/license/). The [notices](packages/react/NOTICE.md) ship with the React package.

## Verification

Install Chromium once with `npx playwright install chromium`. The full suite is `npm run verify`. It needs an available localhost port 3179 and npm access for the independent fixture. Swift verification is separate.

| Command | Purpose |
| --- | --- |
| `npm run tokens` | Regenerate CSS, theme, ESM, declarations, manifest and Swift |
| `npm run tokens:check` | Detect drift without writing files |
| `npm run icons:check` | Reject unintended providers and imports outside the adapter |
| `npm run lib` | Build the shared ESM, types and compiled CSS |
| `npm run lint` | Lint sources with Biome |
| `npm run typecheck` | Check the library, generated Next route types, app and tests |
| `npm test` | Token, contrast, parity, financial and React interaction checks |
| `npm run build` | Validate tokens and build packages and the production Next app |
| `npm start` | Serve the production build |
| `npm run test:browser` | After building, start an isolated production server and run Playwright, axe and screenshots |
| `npm run test:consumer` | Pack both packages and verify plain React and Tailwind production builds outside the monorepo |
| `npm run pack:local` | Write installable tarballs into the ignored artifacts directory |

### Local 0.1.0

Next.js 16.5.3, React and React DOM 19.3.1, TypeScript 7.1.2, Base UI 1.10.0, Tailwind CSS, CLI and PostCSS adapter 4.3.5, PostCSS 8.5.35, Sunghyun Sans Std 1.2.0, Kubai Icons React 0.35.2. Tooling uses Biome 2.6.12, Vitest 5.1.2, Playwright 1.66.1 and the axe Playwright adapter 4.14.1.

All data is local. The Folio fixture uses Monday, January 4, 2027. Reloading resets reading entries and goals. Ledger uses January 30, 2027 and stores created invoices in the current browser tab. No payments are processed. Metrics use actual payment dates and balances for the selected issue month. Outstanding includes overdue. The table count reflects the active filters and its headline metrics stay scoped to January. Sample payments settle on their issue dates.

See [SwiftUI portability](docs/swiftui.md) for the verified Swift fixture, native icon mapping and remaining work. A small native action with Dynamic Type and VoiceOver checks is the next experiment.
