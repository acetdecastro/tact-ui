import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import release from "../../package.json" with { type: "json" };
import { buildCatalog } from "./build-catalog.mjs";

const root = resolve(import.meta.dirname, "../..");

// Assemble an independent npm executable. No workspaces, install hooks or
// runtime zip utilities are required on the consuming machine.
export function packCli(destination) {
  const { version, engines } = release;
  const stage = mkdtempSync(join(tmpdir(), "tact-cli-"));
  try {
    const manifest = {
      name: "@tact-ui/cli",
      version,
      private: true,
      description: "Install tact-ui for React and SwiftUI and explore its offline agent catalog",
      type: "module",
      bin: { "tact-ui": "cli.mjs" },
      license: "MIT",
      engines,
    };
    writeFileSync(join(stage, "package.json"), JSON.stringify(manifest, null, 2));
    for (const name of [`tact-ui-${version}`, `TactUI-${version}`]) {
      execFileSync("unzip", ["-q", join(destination, `${name}.zip`), "-d", stage]);
    }
    for (const file of ["cli.mjs", "setup.mjs"]) {
      copyFileSync(join(import.meta.dirname, file), join(stage, file));
    }
    copyFileSync(join(root, "LICENSE"), join(stage, "LICENSE"));
    copyFileSync(join(root, "docs/cli.md"), join(stage, "README.md"));

    const skill = join(stage, "skills/tact-ui");
    for (const dir of ["agents", "references", "scripts"])
      mkdirSync(join(skill, dir), { recursive: true });
    for (const file of [
      "SKILL.md",
      "agents/openai.yaml",
      "references/react.md",
      "references/swiftui.md",
    ]) {
      copyFileSync(join(root, "skills/tact-ui", file), join(skill, file));
    }
    copyFileSync(join(root, "LICENSE"), join(skill, "LICENSE"));
    copyFileSync(join(import.meta.dirname, "catalog.mjs"), join(skill, "scripts/catalog.mjs"));
    buildCatalog(join(skill, "scripts"));
    const catalog = JSON.parse(readFileSync(join(skill, "scripts/catalog.json"), "utf8"));
    assert.equal(catalog.version, version, "Rebuild the React catalog before packing");

    const [result] = JSON.parse(
      execFileSync(
        "npm",
        ["pack", "--json", "--ignore-scripts", "--pack-destination", resolve(destination)],
        {
          cwd: stage,
          encoding: "utf8",
        },
      ),
    );
    const archive = join(destination, result.filename);
    const digest = createHash("sha256").update(readFileSync(archive)).digest("hex");
    writeFileSync(`${archive}.sha256`, `${digest}  ${result.filename}\n`);
    return archive;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
