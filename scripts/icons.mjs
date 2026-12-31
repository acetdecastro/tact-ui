import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const forbidden =
  /^(?:lucide(?:-react)?|@radix-ui\/|radix-ui|@heroicons\/|@phosphor-icons\/|@tabler\/icons|react-icons(?:\/|$))/;
// These inline illustrations are product identities or data, never action glyphs.
const artwork = new Map([
  ["apps/showcase/docs/Navigation.tsx", "0 0 36 36"],
  ["apps/showcase/docs/Examples.tsx", "0 0 48 34"],
  ["apps/showcase/folio/Brand.tsx", "0 0 48 34"],
  ["apps/showcase/ledger/Ledger.tsx", "0 0 36 32"],
  ["apps/showcase/ledger/components.tsx", "0 0 32 24"],
  ["apps/showcase/relay/RelayMark.tsx", "0 0 28 28"],
  ["apps/showcase/starters/web/PlaceCard.tsx", "0 0 120 76"],
  ["packages/react/src/components/charts.tsx", "0 0 100 100"],
]);
const failures = [];
let count = 0;
function check(path, dependency) {
  if (
    forbidden.test(dependency) ||
    (dependency.startsWith("kubai-icons") &&
      path !== "packages/react/src/icons.tsx" &&
      path !== "packages/react/package.json")
  ) {
    failures.push(`${path} uses ${dependency}`);
  }
}
function inspect(folder) {
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    if ([".next", "node_modules", "dist", "generated", "public"].includes(item.name)) continue;
    const path = join(folder, item.name);
    if (item.isDirectory()) {
      inspect(path);
      continue;
    }
    if (item.name === "package.json") {
      const pkg = JSON.parse(readFileSync(path, "utf8"));
      for (const group of [
        "dependencies",
        "devDependencies",
        "peerDependencies",
        "optionalDependencies",
      ]) {
        for (const dependency of Object.keys(pkg[group] ?? {})) check(path, dependency);
      }
    } else if (/\.(css|swift)$/.test(item.name)) {
      count++;
      const source = readFileSync(path, "utf8");
      if (/\b(?:systemName|systemImage)\s*:|\bimport\s+KubaiIcons\b/.test(source))
        failures.push(`${path} should use TactIcon`);
      if (/content:\s*["'][↑↓←→↵⌘−✓✕]|border-(?:top|left)[^{}]*rotate\((?:-?45|225)deg\)/.test(source))
        failures.push(`${path} draws a CSS glyph`);
    } else if (/\.[cm]?[jt]sx?$/.test(item.name)) {
      count++;
      const source = readFileSync(path, "utf8");
      const svgs = source.match(/<svg\b[^>]*>/g) ?? [];
      if (
        svgs.length &&
        (svgs.length > 1 || !artwork.has(path) || !svgs[0].includes(`viewBox="${artwork.get(path)}"`))
      )
        failures.push(`${path} contains an unreviewed inline SVG`);
      if (/[↑↓←→↵⌘✓✕]|>\s*−\s*</.test(source))
        failures.push(`${path} uses a text glyph instead of an icon`);
      for (const [, name] of source.matchAll(
        /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']([^"']+)["']/g,
      ))
        check(path, name);
      if (/import\s+\*\s+as\s+\w+\s+from\s*["']kubai-icons/.test(source))
        failures.push(`${path} imports a catalogue`);
    }
  }
}
for (const folder of ["apps", "packages", "tests/consumer/fixture"]) inspect(folder);
const root = JSON.parse(readFileSync("package.json", "utf8"));
for (const dependency of Object.keys({ ...root.dependencies, ...root.devDependencies }))
  check("package.json", dependency);
if (failures.length) throw new Error(failures.join("\n"));
console.log(`Icon boundary passed for ${count} source files and package manifests.`);
