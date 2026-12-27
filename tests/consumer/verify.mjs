import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, expect } from "@playwright/test";

// Copy only the fixture, then resolve the compiler, bundler and app from its own npm install.
const repo = resolve(import.meta.dirname, "../..");
const root = mkdtempSync(join(tmpdir(), "tact-consumer-"));
const locked = JSON.parse(readFileSync(join(repo, "package-lock.json"), "utf8")).packages;
const dep = (name) => `${name}@${locked[`node_modules/${name}`].version}`;
const run = (...args) => execFileSync("npm", args, { cwd: root, stdio: "inherit" });
const install = (...deps) =>
  run("install", "--prefer-offline", "--no-audit", "--no-fund", "--no-package-lock", ...deps);
const local = createRequire(join(root, "package.json"));
const load = (name) => import(pathToFileURL(local.resolve(name)).href);

function inspectBundle({ output }) {
  const modules = output.flatMap((asset) => (asset.type === "chunk" ? Object.keys(asset.modules) : []));
  assert(!modules.some((id) => id.includes("lucide-react") || id.includes("@radix-ui/")));
  const icons = modules.filter((id) => id.includes("kubai-icons-react/dist/") && id.includes("/icons/"));
  console.log(
    "Bundled Kubai modules:",
    icons.map((id) => id.split("/dist/").pop()),
  );
  assert(icons.some((id) => id.endsWith("/line/icons/plus.js")));
  assert(!icons.some((id) => id.endsWith("/calendar.js")), "An unused glyph survived tree shaking");
  assert(icons.length < 10, "Unused icon catalogue reached the consumer bundle");
}

function inspectPackage() {
  const dist = join(root, "node_modules/@tact-ui/react/dist");
  const directive = /^["']use client["']/;
  assert.doesNotMatch(readFileSync(join(dist, "index.js"), "utf8"), directive);
  for (const entry of ["icons", "components/button", "components/dialog"]) {
    assert.match(readFileSync(join(dist, `${entry}.js`), "utf8"), directive, entry);
  }
  for (const name of ["tailwindcss", "next", "lucide-react"]) {
    assert.throws(() => local.resolve(name), /Cannot find module/);
  }
}

async function checkPage(page, tailwind, tokens) {
  const host = page.locator("body > button, body > input, body > h2");
  const styles = () =>
    host.evaluateAll((elements) =>
      elements.map((el) => {
        const { font, margin, padding, border, color, background } = getComputedStyle(el);
        return { font, margin, padding, border, color, background };
      }),
    );
  const before = await styles();
  const scrollbar = (element) =>
    element.evaluate((el) => getComputedStyle(el, "::-webkit-scrollbar").width);
  const originalScrollbar = await scrollbar(page.locator("html"));
  if (tailwind) assert.equal(before[0].padding, "8px");
  await page.getByRole("button", { name: "Host control" }).click();
  await page.getByRole("region", { name: "light" }).waitFor();
  assert.deepEqual(await styles(), before, "Library CSS leaked into host elements");
  assert.equal(await scrollbar(page.locator("html")), originalScrollbar, "Host scrollbar changed");
  const rgb = (hex) =>
    `rgb(${hex
      .slice(1)
      .match(/../g)
      .map((part) => Number.parseInt(part, 16))
      .join(", ")})`;
  for (const theme of ["light", "dark"]) {
    const section = page.getByRole("region", { name: theme });
    const stack = section.locator(".tact-scrollbar");
    await expect(stack).toHaveCSS("--tact-scrollbar-opacity", "0");
    await stack.evaluate((el) => {
      el.style.maxHeight = "4rem";
      el.scrollTop = 24;
    });
    await expect(stack).toHaveCSS("--tact-scrollbar-opacity", "1");
    await stack.evaluate((el) => el.style.removeProperty("max-height"));
    const action = section.getByRole("button", { name: "New invoice" });
    const density = theme === "light" ? "comfortable" : "compact";
    const family = theme === "light" ? /^"?Sunghyun Sans"?,/ : "monospace";
    const height = `${tokens[`density.${density}.control.height`][theme]}px`;
    const primary = rgb(tokens["color.action.primary.background"][theme]);
    await expect(section.getByText("₱126,000.00")).toHaveCSS(
      "color",
      rgb(tokens["color.text.primary"][theme]),
    );
    await expect(action).toHaveCSS("background-color", primary);
    await expect(action).toHaveCSS("min-height", height);
    await expect(action).toHaveCSS("font-family", family);
    await expect(action.locator('svg[aria-hidden="true"]')).toBeVisible();
    await action.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "New invoice" });
    const save = dialog.getByRole("button", { name: "Save" });
    await expect(save).toHaveCSS("background-color", primary);
    await expect(save).toHaveCSS("min-height", height);
    await expect(save).toHaveCSS("font-family", family);
    assert.equal(await scrollbar(dialog), "12px");
    await expect(dialog).toHaveCSS("--tact-scrollbar-opacity", "0");
    await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus-visible")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(action).toBeFocused();
  }
  assert(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some(
        (font) =>
          font.family.includes("Sunghyun Sans") && font.weight === "500" && font.status === "loaded",
      );
    }),
    "The packaged Sunghyun Sans Medium font did not load",
  );
}

async function checkBuild(tailwind, browser) {
  console.log(tailwind ? "Existing Tailwind host" : "Plain React host");
  const { build, preview } = await load("vite");
  const plugins = [];
  if (tailwind) plugins.push((await load("@tailwindcss/postcss")).default({ base: root }));
  const css = tailwind ? '@import "tailwindcss" source(none);\n@source inline("p-2");\n' : "";
  writeFileSync(
    join(root, "host.css"),
    `${css}[data-tact-theme="dark"] { --tact-font-sans: monospace; }`,
  );
  const config = { root, configFile: false, logLevel: "error", css: { postcss: { plugins } } };
  inspectBundle(await build(config));
  const tokens = JSON.parse(readFileSync(local.resolve("@tact-ui/tokens/manifest.json"), "utf8"));
  const server = await preview({ ...config, preview: { host: "127.0.0.1", port: 0 } });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(server.resolvedUrls.local[0]);
    await checkPage(page, tailwind, tokens);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    await server.close();
  }
}

let browser;
try {
  cpSync(join(import.meta.dirname, "fixture"), root, { recursive: true });
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({ name: "consumer", private: true, type: "module" }),
  );
  run("pack", "--silent", join(repo, "packages/tokens"), join(repo, "packages/react"));
  const tarballs = readdirSync(root).filter((file) => file.endsWith(".tgz"));
  assert.equal(tarballs.length, 2);
  install(
    ...tarballs,
    ...["react", "react-dom", "@types/react", "@types/react-dom", "typescript", "vite"].map(dep),
  );
  inspectPackage();
  run("exec", "--offline", "--", "tsc");
  browser = await chromium.launch();
  await checkBuild(false, browser);
  install(dep("tailwindcss"), dep("@tailwindcss/postcss"), dep("postcss"));
  await checkBuild(true, browser);
  console.log("Both packed-package consumers passed.");
} finally {
  await browser?.close();
  rmSync(root, { recursive: true, force: true });
}
