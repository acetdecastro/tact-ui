import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { aliases } from "../../apps/showcase/docs/search-aliases.ts";
import { installCode, installCommands, productCode } from "../../apps/showcase/docs/snippets.ts";
import { profileCode } from "../../apps/showcase/docs/tailwind.ts";

const root = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(join(root, path), "utf8");

function swiftExamples() {
  const folder = "apps/ios/Catalog/Samples";
  // Prefer the example teaching a control over those that use it incidentally.
  const topics = {
    Actions: "TactButton TactButtonStyle TactIconButton TactActionBar",
    Forms: "TactField TextField Picker Toggle",
    Feedback: "TactNotice TactToast TactSkeleton TactEmptyState",
    Information: "TactAvatar TactCard TactMetric TactListRow TactStatus",
    Data: "TactSparkline TactTrend charts filters",
    Overlays: "sheet contextMenu confirmationDialog",
    Product: "Folio Ledger Relay bookmark invoice task",
    Onboarding: "authentication sign in",
    Workspace: "permissions roles team",
    Billing: "subscription pricing",
    Attachments: "fileImporter upload",
    Settings: "tactProductTheme appearance",
  };
  return readdirSync(join(root, folder))
    .filter((file) => /^\w+Sample\.swift$/.test(file))
    .sort()
    .map((file) => {
      const example = read(`${folder}/${file}`);
      const name = file.replace(".swift", "");
      const topic = name.replace(/Sample$/, "");
      return {
        kind: "swift",
        name,
        aliases: `SwiftUI iOS iPhone ${topic} ${topics[topic] ?? ""}`,
        example,
      };
    });
}

export function buildCatalog(destination) {
  const catalog = JSON.parse(read("packages/react/dist/catalog.json"));
  const preview = (name) => read(`apps/showcase/docs/previews/${name}.tsx`);
  const entries = [
    ...catalog.components.map((item) => ({
      kind: "component",
      ...item,
      aliases: aliases[item.name],
      example: preview(item.name),
    })),
    ...catalog.patterns.map((item) => ({
      kind: "pattern",
      ...item,
      example: preview(item.file),
    })),
    ...swiftExamples(),
    ...catalog.utilities.map((item) => ({
      kind: "utility",
      ...item,
      exports: [item.name],
      example: item.name === "TactProvider" ? productCode("folio-v1", "system") : undefined,
    })),
    ...catalog.icons.map((name) => ({ kind: "icon", name, exports: [name] })),
    ...Object.entries(catalog.tokens).map(([name, value]) => ({
      kind: "token",
      name,
      css: `--tact-${name.replaceAll(".", "-")}`,
      aliases: value.type === "color" ? "colors" : undefined,
      value,
    })),
    ...Object.entries(catalog.productThemes).map(([name, value]) => ({
      kind: "theme",
      name,
      value,
      example: productCode(name, "system"),
    })),
    {
      kind: "guide",
      name: "Installation",
      aliases: aliases.Installation,
      usage: [
        "From the app root, choose one command with Node 24, npm 11 and Git.",
        `React and the agent skill\n${installCommands.react}`,
        `SwiftUI and the agent skill\n${installCommands.swift}`,
        `Agent skill only\n${installCommands.skill}`,
        "Omit --skill to install the library alone. Append --dry-run to preview changes.",
        "React example",
      ].join("\n\n"),
      example: installCode,
    },
    { kind: "guide", name: "Tailwind CSS", aliases: aliases["Tailwind CSS"], example: profileCode },
    { kind: "guide", name: "Design", aliases: "guidelines", usage: catalog.guidelines },
  ];
  writeFileSync(
    join(destination, "catalog.json"),
    JSON.stringify({ version: catalog.version, entries }),
  );
}
