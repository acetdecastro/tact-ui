import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const forbidden =
  /^(?:lucide(?:-react)?|@radix-ui\/|radix-ui|@heroicons\/|@phosphor-icons\/|@tabler\/icons|react-icons(?:\/|$))/;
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
    } else if (/\.[cm]?[jt]sx?$/.test(item.name)) {
      count++;
      const source = readFileSync(path, "utf8");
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
