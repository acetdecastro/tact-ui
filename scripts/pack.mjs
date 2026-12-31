import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";

const repo = resolve(import.meta.dirname, "..");
const manifest = (dir) => JSON.parse(readFileSync(join(repo, dir, "package.json"), "utf8"));

// Store files in a stable order with uniform timestamps. ZIP metadata should not
// change the checksum each time a maintainer rebuilds identical packages.
function archive(stage, name, destination) {
  const files = readdirSync(join(stage, name), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(stage, join(entry.parentPath, entry.name)))
    .sort();
  const epoch = new Date("2000-01-01T00:00:00Z");
  for (const file of files) utimesSync(join(stage, file), epoch, epoch);
  const zip = `${name}.zip`;
  execFileSync("zip", ["-qX", zip, ...files], { cwd: stage, env: { ...process.env, TZ: "UTC" } });
  mkdirSync(destination, { recursive: true });
  const output = join(destination, zip);
  copyFileSync(join(stage, zip), output);
  const hash = createHash("sha256").update(readFileSync(output)).digest("hex");
  writeFileSync(`${output}.sha256`, `${hash}  ${zip}\n`);
  return output;
}

export function packSwift(destination) {
  const { version } = manifest(".");
  const stage = mkdtempSync(join(tmpdir(), "tact-swift-"));
  try {
    const name = `TactUI-${version}`;
    const bundle = join(stage, name);
    mkdirSync(bundle);
    for (const file of ["Package.swift", "README.md"]) {
      copyFileSync(join(repo, "scripts/swift-release", file), join(bundle, file));
    }
    copyFileSync(join(repo, "LICENSE"), join(bundle, "LICENSE"));
    copyFileSync(join(repo, "packages/swift/NOTICE.md"), join(bundle, "NOTICE.md"));
    writeFileSync(join(bundle, "VERSION"), `${version}\n`);
    mkdirSync(join(bundle, "Sources/TactTokens"), { recursive: true });
    copyFileSync(
      join(repo, "packages/tokens/generated/TactTokens.swift"),
      join(bundle, "Sources/TactTokens/TactTokens.swift"),
    );
    for (const [source, target] of [
      ["Sources", "Sources/TactUI"],
      ["Tests", "Tests/TactUITests"],
    ]) {
      cpSync(join(repo, "packages/swift", source), join(bundle, target), {
        recursive: true,
        filter: (path) => statSync(path).isDirectory() || path.endsWith(".swift"),
      });
    }
    return archive(stage, name, destination);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

export function pack(destination) {
  const { version } = manifest(".");
  const name = `tact-ui-${version}`;
  const components = manifest("packages/react");
  const showcase = manifest("apps/showcase");
  assert.equal(showcase.version, version);
  for (const name of ["@tact-ui/react", "@tact-ui/tokens"]) {
    assert.equal(showcase.dependencies[name], version, `Showcase must pin ${name} ${version}`);
  }
  assert.equal(components.version, version, "React and release versions must match");
  assert.equal(manifest("packages/tokens").version, version, "Token and release versions must match");
  assert.equal(components.dependencies["@tact-ui/tokens"], version, "React must pin matching tokens");
  const stage = mkdtempSync(join(tmpdir(), "tact-pack-"));
  try {
    // Build in a fresh directory so previous releases cannot leak into the ZIP.
    const bundle = join(stage, name);
    mkdirSync(bundle);
    const packed = JSON.parse(
      execFileSync(
        "npm",
        ["pack", "./packages/tokens", "./packages/react", "--json", "--pack-destination", bundle],
        { cwd: repo, encoding: "utf8" },
      ),
    );
    assert.equal(packed.length, 2);
    const archives = Object.fromEntries(packed.map(({ filename, integrity }) => [filename, integrity]));
    writeFileSync(join(bundle, "release.json"), JSON.stringify({ version, archives }, null, 2));
    copyFileSync(join(repo, "scripts/install.mjs"), join(bundle, "install.mjs"));
    copyFileSync(join(repo, "docs/distribution.md"), join(bundle, "README.md"));
    mkdirSync(destination, { recursive: true });
    for (const filename of Object.keys(archives)) {
      copyFileSync(join(bundle, filename), join(destination, filename));
    }
    return archive(stage, name, destination);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

// Only include application sources, checked-in assets and the two releases.
// Never copy an Xcode user directory, local settings or a previous installation.
export function packStarters(destination) {
  const { version } = manifest(".");
  const stage = mkdtempSync(join(tmpdir(), "tact-starters-"));
  const name = `Rezly-${version}`;
  const swift = `TactUI-${version}`;
  const source = "apps/showcase/starters";
  const root = join(stage, name);
  try {
    const web = join(root, "web");
    const vendor = `vendor/tact-ui/${version}`;
    mkdirSync(join(web, vendor), { recursive: true });
    copyFileSync(join(repo, source, "README.md"), join(root, "README.md"));
    copyFileSync(join(repo, "LICENSE"), join(root, "LICENSE"));
    for (const file of [
      "index.html",
      "style.css",
      "main.tsx",
      "PlaceCard.tsx",
      "waitlist.ts",
      "shared.tsx",
      "server.mjs",
      "queue.mjs",
      "tsconfig.json",
    ]) {
      copyFileSync(join(repo, source, "web", file), join(web, file));
    }
    const starter = manifest(join(source, "web"));
    for (const pkg of ["tokens", "react"]) {
      const file = `tact-ui-${pkg}-${version}.tgz`;
      copyFileSync(join(destination, file), join(web, vendor, file));
      starter.dependencies[`@tact-ui/${pkg}`] = `file:${vendor}/${file}`;
    }
    writeFileSync(join(web, "package.json"), `${JSON.stringify(starter, null, 2)}\n`);

    execFileSync("unzip", ["-q", join(destination, `${swift}.zip`), "-d", root]);
    for (const folder of ["Rezly", "RezlyTests"]) {
      cpSync(join(repo, source, "ios", folder), join(root, "ios", folder), {
        recursive: true,
        filter: (path) =>
          statSync(path).isDirectory() || /(?:\.swift|\/AppIcon\.png|\/Contents\.json)$/.test(path),
      });
    }
    const project = "ios/Rezly.xcodeproj";
    const original = readFileSync(join(repo, source, project, "project.pbxproj"), "utf8");
    const linked = original.replace('relativePath = "../../../.."', `relativePath = "../${swift}"`);
    assert.notEqual(linked, original, "Verify the Swift package reference in the Rezly project");
    mkdirSync(join(root, project));
    writeFileSync(join(root, project, "project.pbxproj"), linked);
    return archive(stage, name, destination);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const destination = join(repo, "artifacts");
  if (!process.argv.includes("--swift-only")) console.log("Created", pack(destination));
  console.log("Created", packSwift(destination));
  if (!process.argv.includes("--swift-only")) {
    console.log("Created", packStarters(destination));
    // The Swift-only job runs before npm dependencies are available.
    const { packCli } = await import("./cli/pack.mjs");
    console.log("Created", packCli(destination));
  }
}
