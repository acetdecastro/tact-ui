import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pack, packSwift } from "../../scripts/pack.mjs";
import { packCli } from "../../scripts/cli/pack.mjs";

const repo = resolve(import.meta.dirname, "../..");
const root = realpathSync(mkdtempSync(join(tmpdir(), "tact npx-")));
const release = join(root, "build output");
const web = join(root, "web app");
const ios = join(root, "native app");
const home = join(root, "codex home");
const read = (file) => readFileSync(file, "utf8");
const json = (file) => JSON.parse(read(file));
const locked = json(join(repo, "package-lock.json")).packages;
const { version } = locked[""];
const env = { ...process.env, CODEX_HOME: home, npm_config_audit: "false" };
const run = (cmd, args, cwd = root) => execFileSync(cmd, args, { cwd, encoding: "utf8", env });
const projectSkill = join(web, ".agents/skills/tact-ui");
const vendor = `vendor/tact-ui/${version}`;

try {
  pack(release);
  packSwift(release);
  const archive = packCli(release);
  const digest = createHash("sha256").update(readFileSync(archive)).digest("hex");
  assert.equal(read(`${archive}.sha256`), `${digest}  tact-ui-cli-${version}.tgz\n`);
  const args = ["--yes", `file:${archive}`];
  const cli = (...options) => JSON.parse(run("npx", [...args, ...options, "--json"]));
  const rejects = (code, ...options) => {
    const result = spawnSync("npx", [...args, ...options, "--json"], {
      cwd: root,
      encoding: "utf8",
      env,
    });
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, "");
    assert.equal(JSON.parse(result.stderr).error.code, code);
  };

  assert.match(run("npx", ["--offline", ...args, "--help"]), /skill install/);
  assert.equal(cli("--version").version, version);
  assert.equal(cli("search", "swift forms").results[0].name, "FormsSample");
  const button = cli("show", "Button");
  assert.equal(button.example, read(join(repo, "apps/showcase/docs/previews/Button.tsx")));
  assert.equal(cli("show", "DataTableRow").name, "DataTable");
  assert.equal(cli("show", "color.focus").css, "--tact-color-focus");
  rejects("NOT_FOUND", "show", "NoSuchComponent");
  rejects("USAGE", "init", "--platform", "other");
  rejects("INVALID_PROJECT", "init");
  assert.deepEqual(readdirSync(root), ["build output"]);

  mkdirSync(web);
  const pkg = join(web, "package.json");
  const manifest = JSON.stringify({
    name: "web-app",
    private: true,
    dependencies: {
      react: locked["node_modules/react"].version,
      "react-dom": locked["node_modules/react-dom"].version,
    },
  });
  writeFileSync(pkg, manifest);
  const init = ["init", "--cwd", web, "--skill"];
  const plan = cli(...init, "--dry-run");
  assert.equal(plan.dryRun, true);
  assert.equal(plan.changes[0].manager, "npm");
  assert.deepEqual(
    plan.changes.map((change) => change.path),
    [vendor, ".agents/skills/tact-ui"],
  );
  assert.deepEqual(readdirSync(web), ["package.json"]);
  assert.equal(read(pkg), manifest);

  const yarn = join(web, "yarn.lock");
  const pnpm = join(web, "pnpm-lock.yaml");
  writeFileSync(yarn, "");
  writeFileSync(pnpm, "");
  rejects("CONFLICT", ...init, "--dry-run");
  rmSync(yarn);
  assert.equal(cli(...init, "--dry-run").changes[0].manager, "pnpm");
  rmSync(pnpm);
  const link = join(web, ".agents");
  symlinkSync(root, link);
  rejects("CONFLICT", ...init);
  rmSync(link);
  assert.deepEqual(readdirSync(web), ["package.json"]);

  const installed = cli(...init);
  assert.equal(installed.dryRun, false);
  assert.deepEqual(installed.changes, plan.changes);
  for (const name of ["tokens", "react"]) {
    const file = `tact-ui-${name}-${version}.tgz`;
    assert.equal(json(pkg).dependencies[`@tact-ui/${name}`], `file:${vendor}/${file}`);
    assert.deepEqual(readFileSync(join(web, vendor, file)), readFileSync(join(release, file)));
  }
  assert(!read(join(web, "package-lock.json")).includes(root));
  run("npm", ["ci", "--offline", "--no-audit", "--no-fund"], web);
  assert.equal(json(join(web, "node_modules/@tact-ui/react/package.json")).version, version);
  const skill = read(join(projectSkill, "SKILL.md"));
  assert.match(skill, /^---\nname: tact-ui\n/);
  assert(skill.split("\n---\n")[0].includes(`version: "${version}"`));
  const helper = join(projectSkill, "scripts/catalog.mjs");
  const offline = (...lookup) => JSON.parse(run(process.execPath, [helper, ...lookup, "--json"]));
  const installation = offline("show", "Installation");
  assert.equal(installation.version, version);
  assert.deepEqual(installation, cli("show", "Installation"));
  for (const args of ["init --skill", "init --platform swift --skill", "skill install"]) {
    const command = `npx --yes github:acetdecastro/tact-ui#cli-v${version} ${args}`;
    assert(installation.usage.split("\n").includes(command), command);
  }
  assert.deepEqual(offline("show", "Button"), button);
  const resolution = offline("show", "Conflicting edits");
  assert.equal(resolution.kind, "pattern");
  assert.equal(resolution.example, read(join(repo, "apps/showcase/docs/previews/ResolveEdits.tsx")));
  assert.equal(
    offline("show", "FormsSample").example,
    read(join(repo, "apps/ios/Catalog/Samples/FormsSample.swift")),
  );
  assert.equal(offline("show", "modal").name, "Dialog");
  assert.equal(offline("show", "TactButton").name, "ActionsSample");
  assert.equal(offline("show", "ProductSample").example,
    read(join(repo, "apps/ios/Catalog/Samples/ProductSample.swift")));
  assert(offline("search", "booking date").suggestions.includes("date"));
  assert.equal(offline("search", "login").results[0].kind, "pattern");
  assert.equal(cli(...init).changes[1].action, "keep");
  writeFileSync(join(projectSkill, "SKILL.md"), "my changes");
  rejects("CONFLICT", ...init);
  assert.equal(read(join(projectSkill, "SKILL.md")), "my changes");

  assert(!existsSync(home));
  cli("skill", "install", "--global");
  assert.equal(
    read(join(home, "skills/tact-ui/references/react.md")),
    read(join(repo, "skills/tact-ui/references/react.md")),
  );
  mkdirSync(ios);
  const native = ["init", "--platform", "swift", "--cwd", ios, "--skill"];
  const swift = join(ios, "Vendor", `TactUI-${version}`);
  cli(...native);
  assert.equal(read(join(ios, ".agents/skills/tact-ui/SKILL.md")), skill);
  assert.equal(read(join(swift, "VERSION")).trim(), version);
  assert.deepEqual(
    readFileSync(join(swift, "Sources/TactTokens/TactTokens.swift")),
    readFileSync(join(repo, "packages/tokens/generated/TactTokens.swift")),
  );
  assert(existsSync(join(swift, "NOTICE.md")));
  assert(!existsSync(join(ios, "node_modules")));
  mkdirSync(join(swift, ".build"));
  assert.equal(cli(...native).changes[0].action, "keep");
  writeFileSync(join(swift, "Package.swift"), "my changes");
  rejects("CONFLICT", ...native);
  assert.equal(read(join(swift, "Package.swift")), "my changes");
  console.log(
    "Packed npx installer, offline catalog, Swift package and local and global skills passed.",
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
