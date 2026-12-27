# tact-ui · Version 2 visual references

Use these desktop PNGs for the visual direction and this mapping for the glyphs. Build all text, controls and navigation as actual components. Source each icon from `kubai-icons-react/line` using explicit imports. Check names against the installed version. The rendered library takes precedence over any small differences in the generated artwork.

| Reference | Showcase route | Control → Kubai component |
| --- | --- | --- |
| 01-folio-landing.png | /examples/marketing | Open app → ArrowUpRight, Try Folio → ArrowRight |
| 02-folio-reader.png | /examples/reader | Today → Calendar, History → History, Settings → Settings, Log reading → Plus, View all → ArrowUpRight |
| 03-ledger-invoices.png | /examples/invoices | Search invoices → Search, filters → ChevronDown, Date → Calendar, Export → Download, row actions → MoreHorizontal, pagination → ChevronLeft and ChevronRight |
| 04-ledger-overview.png | /examples/dashboard | Month → Calendar and ChevronDown, View all → ArrowUpRight |

## Shared Ledger header

Use a single shared header for both Ledger routes. Overview uses LayoutDashboard, Invoices uses Invoice, Customers uses Users, Reports uses ChartBar, Settings uses Settings and New invoice uses Plus. Use the same Calendar component on both screens. Keep Paid this month, Outstanding and Overdue in that order. Scope the overview invoice count to the selected month and the invoice table count to the active filters. Compute all values from the shared fixture.

## Shared defaults

- Start with 20px controls, 20px navigation, and 16px dense table actions. Use the same semantic size tokens on both Ledger screens. Match visual weight across controls. Use strokeWidth={1.75}, currentColor and trigger="none". Keep icon motion opt-in.
- Use visible labels where shown. Give standalone settings, export, overflow and pagination buttons accessible names. Hide decorative SVGs from assistive technology.
- Keep the product marks, customer logos, book covers, realistic page block and ribbon separate from the icon library. Use the handoff's typography, density and responsive rules.
- Use the official components at implementation time. Preserve the package’s license notices.

[Line guide](https://icons.kubai.design/docs/guides/line/) · [React](https://icons.kubai.design/docs/react/) · [shadcn integration](https://icons.kubai.design/docs/guides/shadcn-ui/) · [License](https://icons.kubai.design/license/)
