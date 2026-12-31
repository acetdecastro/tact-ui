import { catalog } from "../../docs/catalog";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# tact-ui ${catalog.version}`,
    "",
    "> A React 19 design system for independent products. Import components from @tact-ui/react and load @tact-ui/react/styles.css once.",
    "",
    "- [Complete reference](/tact-ui.json) includes props, copyable source, icons, token values and design guidance.",
    "- [Installation](/docs/installation)",
    "- [Theming](/docs/theming) covers scoped appearance, density and brand overrides.",
    "- [Accessibility](/docs/accessibility)",
    "",
    "## Patterns",
    "",
    ...catalog.patterns.map(({ name, href, description }) => `- [${name}](${href}) — ${description}`),
    "",
    "## Components",
    "",
    ...catalog.components.map(({ name, href, description }) => `- [${name}](${href}) — ${description}`),
    "",
    "## Examples",
    "",
    ...catalog.pages
      .filter(({ href }) => href.startsWith("/examples/"))
      .map(({ name, href }) => `- [${name}](${href})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
