import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const repo = resolve(import.meta.dirname, "..");
const manifest = (dir) => JSON.parse(readFileSync(join(repo, dir, "package.json"), "utf8"));

export function pack(destination) {
  const { version } = manifest(".");
  const name = `tact-ui-${version}`;
  const components = manifest("packages/react");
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
    const archive = `${name}.zip`;
    execFileSync("zip", ["-qrX", archive, name], { cwd: stage });
    mkdirSync(destination, { recursive: true });
    for (const filename of Object.keys(archives)) {
      copyFileSync(join(bundle, filename), join(destination, filename));
    }
    copyFileSync(join(stage, archive), join(destination, archive));
    return join(destination, archive);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

if (import.meta.main) console.log("Created", pack(join(repo, "artifacts")));
