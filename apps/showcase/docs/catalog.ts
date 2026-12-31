// Shared by the guide search, plain-text directory and JSON reference.
// Read the small adapter at build time so search doesn't bundle the glyphs.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { productThemes } from "@tact-ui/tokens";
import tokens from "@tact-ui/tokens/manifest.json" with { type: "json" };
import metadata from "../package.json" with { type: "json" };
import type { SearchData } from "./search-index.ts";
import { guides } from "./registry.ts";
import { patterns } from "./patterns.ts";
import { groups, links, slug, isPattern, patternFiles } from "./routes.ts";

const root = join(process.cwd(), "../..");
const adapter = readFileSync(join(root, "packages/react/src/icons.tsx"), "utf8");
const icons = Array.from(adapter.matchAll(/^export const (\w+Icon)\b/gm), ([, name]) => name).sort();
const related: Record<string, string[]> = {
  Accordion: ["AccordionItem", "AccordionTrigger", "AccordionPanel"],
  Card: ["CardHeader", "CardTitle", "CardDescription", "CardAction", "CardContent", "CardFooter"],
  Collapsible: ["CollapsibleIndicator"],
  DataTable: ["DataTableRow"],
  Dialog: ["DialogClose"],
  Kbd: ["KbdGroup"],
  Popover: ["PopoverClose"],
  Table: [
    "TableHeader",
    "TableBody",
    "TableRow",
    "TableHead",
    "TableCell",
    "TableContainer",
    "TableSortHead",
  ],
  Tooltip: ["TooltipProvider"],
  Toast: ["ToastProvider", "useToast"],
};
const components = Object.entries(guides).map(([name, guide]) => ({
  name,
  href: `/components/${slug(name)}`,
  ...guide,
  exports: name === "Toast" ? related.Toast : [name, ...(related[name] ?? [])],
}));

for (const [group, names] of Object.entries(groups)) {
  for (const name of names) {
    if (guides[name]?.group !== group) throw Error(`Missing or misplaced guide for ${name}`);
  }
}

export const catalog = {
  version: metadata.version,
  components,
  patterns: links.flatMap(({ name, href }) =>
    isPattern(name) ? [{ name, href, file: patternFiles[name], ...patterns[name] }] : [],
  ),
  tokens,
  productThemes,
  icons,
  utilities: [
    { name: "scrollbarRef", href: "/docs/layout-patterns#scrollbars" },
    { name: "TactProvider", href: "/docs/theming#customizer" },
  ],
  guidelines: readFileSync(join(root, "DESIGN.md"), "utf8"),
  pages: links,
};

const aliases: Record<string, string> = {
  "Relay · Project management": "SaaS dashboard workspace tasks sign in register sidebar",
  "Tailwind CSS": "tailwindcss v4 utilities className overrides layers theme bridge design tokens",
  Theming: "theme appearance branding accent color customizer",
  "Product themes": "TactProvider Folio Ledger Relay Rezly SwiftUI productThemes preset brand",
  Iconography: "icons kubai",
  Kbd: "keyboard shortcut key combination",
  Avatar: "profile photo initials",
  Progress: "progressbar segmented continuous steps completion",
  Collapsible: "disclosure expand collapse",
  Accordion: "faq disclosure grouped panels",
  Popover: "anchored popup nonmodal",
  TextInput: "text field input search clear",
  SegmentedControl: "radio group",
  "Layout patterns": "layout",
  Drawer: "sheet side panel",
  Dialog: "modal dialogue",
  Motion: "animation transitions",
  Installation: "install npm packages setup",
};

export const searchData: SearchData = {
  pages: [
    ...links.map(({ name, href }) => {
      if (isPattern(name)) {
        return { name, href, group: "Pattern", aliases: `patterns ${patterns[name].aliases}` };
      }
      return {
        name,
        href,
        group: href.startsWith("/examples") ? "Example" : (guides[name]?.group ?? "Guide"),
        aliases: [aliases[name], ...(related[name] ?? [])].filter(Boolean).join(" "),
      };
    }),
    {
      name: "Scrollbars",
      group: "Layout",
      href: "/docs/layout-patterns#scrollbars",
      aliases: "scrollbarRef",
    },
    { name: "Save book", group: "Example", href: "/docs/getting-started#stateful-action" },
    {
      name: "Theme customizer",
      group: "Guide",
      href: "/docs/theming#customizer",
      aliases: "TactProvider corners radius",
    },
  ],
  components: components.map(({ name, href, props }) => ({
    name,
    href,
    props: props
      .flatMap(([names]) => names.split(" / "))
      // Exported helpers already lead to the guide through its aliases.
      .filter((prop) => !related[name]?.includes(prop)),
  })),
  icons,
  tokens: Object.keys(tokens),
};
