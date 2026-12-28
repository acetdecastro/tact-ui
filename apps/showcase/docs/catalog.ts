// Shared by the guide search, plain-text directory and JSON reference.
// Read the small adapter at build time so search doesn't bundle the glyphs.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import tokens from "@tact-ui/tokens/manifest.json" with { type: "json" };
import metadata from "../package.json" with { type: "json" };
import { guides } from "./registry.ts";
import { groups, links, slug } from "./routes.ts";

const root = join(process.cwd(), "../..");
const adapter = readFileSync(join(root, "packages/react/src/icons.tsx"), "utf8");
const icons = Array.from(adapter.matchAll(/^export const (\w+Icon)\b/gm), ([, name]) => name).sort();
const related: Record<string, string[]> = {
  Card: ["CardHeader", "CardTitle", "CardDescription", "CardAction", "CardContent", "CardFooter"],
  Collapsible: ["CollapsibleIndicator"],
  DataTable: ["DataTableRow"],
  Dialog: ["DialogClose"],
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
  tokens,
  icons,
  utilities: [
    { name: "scrollbarRef", href: "/docs/layout-patterns#scrollbars" },
    { name: "TactProvider", href: "/docs/theming#customizer" },
  ],
  guidelines: readFileSync(join(root, "DESIGN.md"), "utf8"),
  pages: links,
};

export interface Destination {
  name: string;
  href: string;
  group: string;
  aliases?: string;
}

const aliases: Record<string, string> = {
  "Relay · Project management": "SaaS dashboard workspace tasks sign in register sidebar",
  "Tailwind CSS": "tailwindcss v4 utilities className overrides layers theme bridge design tokens",
  Theming: "theme appearance branding accent color customizer",
  Iconography: "icons kubai",
  Avatar: "profile photo initials",
  Progress: "progressbar segmented continuous steps completion",
  Collapsible: "disclosure expand collapse",
  Popover: "anchored popup nonmodal",
  TextInput: "text field input search clear",
  SegmentedControl: "radio group",
  "Layout patterns": "layout",
  Drawer: "sheet side panel",
  Dialog: "modal dialogue",
  Motion: "animation transitions",
  Installation: "install npm packages setup",
};

export const destinations: Destination[] = [
  ...links.map(({ name, href }) => ({
    name,
    href,
    group: href.startsWith("/examples") ? "Example" : (guides[name]?.group ?? "Guide"),
    aliases: [aliases[name], ...(related[name] ?? [])].filter(Boolean).join(" "),
  })),
  {
    name: "Scrollbars",
    group: "Layout",
    href: "/docs/layout-patterns#scrollbars",
    aliases: "scrollbarRef",
  },
  { name: "Save book", group: "Example", href: "/docs/getting-started#stateful-action" },
  { name: "Theme customizer", group: "Guide", href: "/docs/theming#customizer", aliases: "TactProvider corners radius" },
  ...components.flatMap(({ name, href, props }) =>
    props
      .flatMap(([names]) => names.split(" / "))
      // Exported helpers already lead to the guide through its aliases.
      .filter((prop) => !related[name]?.includes(prop))
      .map((prop) => ({
        name: prop.includes(".") ? prop.replace(".", " · ") : `${name} · ${prop}`,
        group: "Prop",
        href: `${href}#props`,
        aliases: prop.split(".").at(-1),
      })),
  ),
  ...icons.map((name) => ({ name, group: "Icon", href: `/docs/iconography#${name}` })),
  ...Object.keys(tokens).map((name) => ({
    name,
    group: "Token",
    aliases: `--tact-${name.replaceAll(".", "-")}`,
    href: `/docs/design-tokens#${name}`,
  })),
];
