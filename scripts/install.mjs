// This standalone file ships with the two local package archives.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function install() {
  const bundle = import.meta.dirname;
  const release = join(bundle, "release.json");
  if (!existsSync(release)) throw new Error("Extract the complete tact-ui ZIP before installing.");
  if (!existsSync("package.json")) {
    throw new Error("Run the installer from the app directory containing package.json.");
  }
  const locks = [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lock", "bun"],
    ["bun.lockb", "bun"],
    ["package-lock.json", "npm"],
    ["npm-shrinkwrap.json", "npm"],
  ].filter(([file]) => existsSync(file));
  if (new Set(locks.map(([, manager]) => manager)).size > 1)
    throw new Error("Multiple package managers detected. Keep only your app's lockfile.");
  const [lock, manager] = locks[0] ?? ["package-lock.json", "npm"];
  const { version, archives } = JSON.parse(readFileSync(release, "utf8"));
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error("Invalid tact-ui release version.");
  const files = ["tokens", "react"].map((pkg) => `tact-ui-${pkg}-${version}.tgz`);
  const integrity = (path) =>
    `sha512-${createHash("sha512").update(readFileSync(path)).digest("base64")}`;
  const dir = `vendor/tact-ui/${version}`;
  for (const file of files) {
    if (integrity(join(bundle, file)) !== archives[file]) {
      throw new Error(`Damaged archive ${file}. Extract the ZIP again.`);
    }
    const target = join(dir, file);
    if (existsSync(target) && integrity(target) !== archives[file]) {
      throw new Error(
        `A different build already exists at ${target}. Check its version before replacing it.`,
      );
    }
  }
  mkdirSync(dir, { recursive: true });
  for (const file of files) {
    const target = join(dir, file);
    if (!existsSync(target)) copyFileSync(join(bundle, file), target);
  }
  const args =
    manager === "npm" ? ["install", "--save", "--no-audit", "--no-fund", "--prefer-offline"] : ["add"];
  execFileSync(manager, [...args, ...files.map((file) => `file:./${dir}/${file}`)], {
    stdio: "inherit",
  });
  console.log(`Installed tact-ui ${version}. Keep ${dir}, package.json and ${lock} together.`);
}

try {
  install();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
