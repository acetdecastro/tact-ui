#!/usr/bin/env node
import { parseArgs } from "node:util";
import manifest from "./package.json" with { type: "json" };
import { setup } from "./setup.mjs";
import { formatCatalog, queryCatalog } from "./skills/tact-ui/scripts/catalog.mjs";

const { version } = manifest;
const help = `tact-ui ${version}

  init [--platform web|swift] [--skill]   Install in a React app or vendor SwiftUI
  skill install [--global]               Install the tact-ui agent skill
  search <query>                         Find components, patterns, tokens and examples
  show <name>                            Inspect an API and its example

Setup defaults to the current project. Use --cwd <directory> to select another
project or --dry-run to preview the changes. The global skill goes in
$CODEX_HOME/skills or ~/.codex/skills. Use --json for machine-readable output.
Pass --help for this guide or --version for the bundled release.`;

function usage(message) {
  throw Object.assign(new Error(`${message} Run with --help for usage.`), { code: "USAGE" });
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      json: { type: "boolean" },
      cwd: { type: "string" },
      platform: { type: "string" },
      "dry-run": { type: "boolean" },
      skill: { type: "boolean" },
      global: { type: "boolean" },
    },
  });
  const [command, ...args] = positionals;
  if (values.version) return console.log(values.json ? JSON.stringify({ version }) : version);
  if (values.help || !command)
    return console.log(values.json ? JSON.stringify({ version, help }) : help);

  const init = command === "init";
  const skill = command === "skill" && args[0] === "install";
  if (values.global && !skill) usage("--global requires skill install.");
  if (!init && (values.platform !== undefined || values.skill))
    usage("--platform and --skill require init.");
  if (!init && !skill) {
    if (values.cwd !== undefined || values["dry-run"]) usage("--cwd and --dry-run apply to setup only.");
    if (command !== "search" && command !== "show") usage("Unknown command.");
    const result = queryCatalog(command, args.join(" "));
    return console.log(values.json ? JSON.stringify(result) : formatCatalog(result));
  }

  if (args.length !== (skill ? 1 : 0)) usage("Unexpected argument.");
  const platform = values.platform ?? "web";
  if (!["web", "swift"].includes(platform)) usage("Choose --platform web or --platform swift.");
  if (values.cwd === "" || (values.global && values.cwd !== undefined))
    usage("Invalid --cwd for setup.");

  const result = setup({
    version,
    cwd: values.cwd ?? process.cwd(),
    platform: init ? platform : undefined,
    skill: skill || values.skill,
    global: values.global,
    dryRun: values["dry-run"] ?? false,
    json: values.json,
  });
  if (values.json) return console.log(JSON.stringify(result));
  console.log(`tact-ui ${version} in ${result.directory}`);
  for (const { action, path, packages, manager } of result.changes) {
    if (action === "install") {
      if (result.dryRun)
        console.log(
          `Would install ${packages.join(" and ")} from ${path} using ${manager}, updating package.json and its lockfile.`,
        );
      continue;
    }
    const label = result.dryRun ? `Would ${action}` : action === "copy" ? "Copied" : "Kept";
    console.log(`${label} ${path}`);
  }
  for (const step of result.nextSteps) console.log(step);
}

try {
  main();
} catch (error) {
  const code = error.code ?? "SETUP_FAILED";
  const message = error.message;
  console.error(
    process.argv.includes("--json") ? JSON.stringify({ error: { code, message } }) : message,
  );
  process.exitCode = 1;
}
