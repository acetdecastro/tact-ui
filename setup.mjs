import { execFileSync } from "node:child_process";
import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";

const bundle = import.meta.dirname;
const stat = (file) => lstatSync(file, { throwIfNoEntry: false });

function conflict(path) {
  throw Object.assign(new Error(`Refusing to replace ${path}. Move it aside before retrying.`), {
    code: "CONFLICT",
  });
}

// Only follow the caller's chosen root. A link in a managed path could redirect a write.
function checkDirectory(root, relative) {
  let path = root;
  for (const part of relative.split(sep)) {
    path = join(path, part);
    const entry = stat(path);
    if (!entry) return false;
    if (!entry.isDirectory()) conflict(path);
  }
  return true;
}

// Respect local edits on subsequent runs. Ignore extra files such as SwiftPM build output.
function checkCopy(source, target) {
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(target, entry.name);
    if (entry.isDirectory()) {
      if (!stat(to)?.isDirectory()) conflict(to);
      checkCopy(from, to);
    } else if (!stat(to)?.isFile() || !readFileSync(from).equals(readFileSync(to))) {
      conflict(to);
    }
  }
}

function copyDirectory(source, target) {
  mkdirSync(dirname(target), { recursive: true });
  const stage = mkdtempSync(join(dirname(target), ".tact-"));
  try {
    cpSync(source, stage, { recursive: true });
    if (stat(target)) conflict(target);
    renameSync(stage, target);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

// Preview the files the standalone installer can change, without running a
// package manager or creating a lockfile during --dry-run.
function planWeb(directory, version) {
  const manifest = join(directory, "package.json");
  if (!stat(manifest)?.isFile()) {
    throw Object.assign(new Error("Run init in your React app alongside package.json."), {
      code: "INVALID_PROJECT",
    });
  }
  JSON.parse(readFileSync(manifest, "utf8"));
  const managers = new Set();
  for (const [manager, names] of Object.entries({
    npm: ["package-lock.json", "npm-shrinkwrap.json"],
    pnpm: ["pnpm-lock.yaml"],
    yarn: ["yarn.lock"],
    bun: ["bun.lock", "bun.lockb"],
  })) {
    for (const name of names) {
      const file = join(directory, name);
      const lock = stat(file);
      if (!lock) continue;
      if (!lock.isFile()) conflict(file);
      managers.add(manager);
    }
  }
  if (managers.size > 1) {
    throw Object.assign(new Error("Multiple package managers detected. Check your app's lockfiles."), {
      code: "CONFLICT",
    });
  }
  const path = join("vendor", "tact-ui", version);
  checkDirectory(directory, path);
  for (const pkg of ["tokens", "react"]) {
    const file = `tact-ui-${pkg}-${version}.tgz`;
    const archive = join(directory, path, file);
    const entry = stat(archive);
    if (!entry) continue;
    const source = join(bundle, `tact-ui-${version}`, file);
    if (!entry.isFile() || !readFileSync(source).equals(readFileSync(archive))) conflict(archive);
  }
  return {
    action: "install",
    path,
    manager: [...managers][0] ?? "npm",
    packages: ["@tact-ui/tokens", "@tact-ui/react"],
  };
}

function installWeb(cwd, version, json) {
  // Run the same checksum checks, lockfile detection and install as the web ZIP.
  const installer = join(bundle, `tact-ui-${version}`, "install.mjs");
  try {
    execFileSync(process.execPath, [installer], { cwd, stdio: json ? "pipe" : "inherit" });
  } catch (error) {
    const message =
      error.stderr?.toString().trim() || "The web installer failed. Check the package manager output.";
    throw Object.assign(new Error(message), { code: "INSTALL_FAILED" });
  }
}

export function setup({ version, cwd, platform, skill, global, dryRun, json }) {
  const directory = global ? resolve(process.env.CODEX_HOME || join(homedir(), ".codex")) : resolve(cwd);
  const changes = [];
  const nextSteps = [];
  const copies = [];
  function planCopy(source, path) {
    const target = join(directory, path);
    const exists = checkDirectory(directory, path);
    if (exists) checkCopy(source, target);
    else copies.push({ source, target });
    changes.push({ action: exists ? "keep" : "copy", path });
  }

  if (!global && !stat(directory)?.isDirectory()) {
    throw Object.assign(
      new Error(`Choose an existing project directory with --cwd. Received ${directory}`),
      {
        code: "INVALID_PROJECT",
      },
    );
  }

  if (platform === "web") {
    const web = planWeb(directory, version);
    changes.push(web);
    nextSteps.push(
      'Import "@tact-ui/react/styles.css" once at your app entry. Optionally import "@tact-ui/react/fonts.css" first.',
      `Keep ${web.path} with package.json and your lockfile.`,
    );
  } else if (platform === "swift") {
    const name = `TactUI-${version}`;
    const path = join("Vendor", name);
    planCopy(join(bundle, name), path);
    nextSteps.push(
      `In Xcode, add ${path} as a local package and link TactUI. Link TactTokens for direct token access.`,
    );
  }

  if (skill) {
    const source = join(bundle, "skills", "tact-ui");
    planCopy(source, global ? join("skills", "tact-ui") : join(".agents", "skills", "tact-ui"));
    nextSteps.push("Start a new agent session and ask $tact-ui to build a screen.");
  }

  // Validate all requested destinations before the first change to the consumer.
  if (!dryRun) {
    if (platform === "web") installWeb(directory, version, json);
    for (const { source, target } of copies) copyDirectory(source, target);
  }
  return { version, directory, dryRun, changes, nextSteps };
}
