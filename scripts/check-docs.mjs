import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import * as reactPackage from "@tact-ui/react";
import { allComponents, links, patternFiles } from "../apps/showcase/docs/routes.ts";
import { destinations } from "../apps/showcase/docs/search-index.ts";
import {
  installCode,
  installCommands,
  productCode,
  layoutCode,
  scrollRegionCode,
  documentScrollbarCode,
  copyCode,
  lockCode,
  downloadCode,
  toneCode,
} from "../apps/showcase/docs/snippets.ts";
import { cardCode, cards, profileCode } from "../apps/showcase/docs/tailwind.ts";
import { exampleCode } from "../apps/showcase/docs/source.ts";

const root = resolve(import.meta.dirname, "..");
for (const [guide, commands] of Object.entries({
  "README.md": Object.values(installCommands),
  "docs/cli.md": Object.values(installCommands),
  "docs/distribution.md": Object.values(installCommands),
  "docs/swiftui.md": [installCommands.swift, installCommands.skill],
  "packages/react/README.md": [installCommands.react],
  "scripts/swift-release/README.md": [installCommands.swift],
  "skills/tact-ui/SKILL.md": Object.values(installCommands),
})) {
  const lines = readFileSync(join(root, guide), "utf8").split(/\r?\n/);
  for (const command of commands) {
    assert(lines.includes(command), `Missing GitHub install command in ${guide}: ${command}`);
  }
}

const dir = mkdtempSync(join(root, ".check-guides-"));
try {
  const app = join(root, "apps/showcase");
  process.chdir(app);
  const { catalog, searchData } = await import("../apps/showcase/docs/catalog.ts");
  const entries = destinations(searchData);
  const bytes = Buffer.byteLength(JSON.stringify(searchData));
  console.log(`Search data: ${entries.length} destinations in ${bytes} bytes before compression.`);
  assert.equal(new Set(entries.map(({ name }) => name)).size, entries.length, "Duplicate search label");
  const routes = new Set(links.map(({ href }) => href));
  for (const { href } of entries) assert(routes.has(href.split("#")[0]), `Unknown search route ${href}`);
  const documented = new Set([
    ...catalog.components.flatMap((item) => item.exports),
    ...catalog.utilities.map((item) => item.name),
    ...catalog.icons,
  ]);
  assert.deepEqual(documented, new Set(Object.keys(reactPackage)), "Catalog and runtime exports differ");
  assert.equal(new Set(links.map(({ href }) => href)).size, links.length, "Duplicate guide path");
  for (const name of allComponents) {
    const symbols = name === "Toast" ? ["ToastProvider", "useToast"] : [name];
    for (const symbol of symbols) {
      assert(Object.hasOwn(reactPackage, symbol), `Missing public export for ${name}: ${symbol}`);
    }
  }
  const modules = [...allComponents, ...Object.values(patternFiles)];
  const examples = await Promise.all(modules.map(async (name) => [name, await exampleCode(name)]));
  const skill = readFileSync(join(root, "skills/tact-ui/references/react.md"), "utf8");
  const editor = skill.match(/```tsx\n([\s\S]+?)\n```/);
  assert(editor, "The React skill should include a copyable example");
  examples.push(
    ["SkillNameEditor", editor[1]],
    ["SaveBook", readFileSync("docs/SaveBook.tsx", "utf8")],
    ["Install", installCode],
    ...Object.keys(catalog.productThemes).map((id) => [`Product-${id}`, productCode(id, "system")]),
    ["RootLayout", layoutCode],
    ["Guides", scrollRegionCode],
    ["DocumentScrollbar", documentScrollbarCode],
    ["TailwindProfile", profileCode],
    ...cards.map(({ name, classes }) => [`Tailwind${name}`, cardCode(classes)]),
    ["CopyIcon", copyCode],
    ["SizedIcons", lockCode(32, 1.75)],
    ["AnimatedIcon", downloadCode(true)],
    ["StaticIcon", downloadCode(false)],
    ["Feedback", toneCode],
  );
  writeFileSync(join(dir, "css.d.ts"), 'declare module "*.css";');
  for (const [name, source] of examples) writeFileSync(join(dir, `${name}.tsx`), source);
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify({
      extends: "../tsconfig.json",
      compilerOptions: { noEmit: true, noUnusedLocals: true },
      include: ["*.tsx", "css.d.ts", "../tests/public-api.ts"],
    }),
  );
  execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", dir], { stdio: "inherit" });
  console.log(`Checked ${examples.length} standalone examples and the public API.`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
