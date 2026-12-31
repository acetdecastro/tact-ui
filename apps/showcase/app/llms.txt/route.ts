import { catalog } from "../../docs/catalog";
import { installCommands } from "../../docs/snippets";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# tact-ui ${catalog.version}`,
    "",
    "> A design system for React 19 and SwiftUI. On the web, import components from @tact-ui/react and load @tact-ui/react/styles.css once.",
    "",
    "- [Complete reference](/tact-ui.json) includes props, copyable source, icons, token values and design guidance.",
    "- [Installation](/docs/installation) uses Node 24, npm 11 and Git from your project root.",
    `- React and agent skill — \`${installCommands.react}\``,
    `- SwiftUI and agent skill — \`${installCommands.swift}\``,
    `- Agent skill only — \`${installCommands.skill}\``,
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
