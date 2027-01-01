import {
  nativeCSS,
  bridgeCSS,
  cards,
  cardCode,
  profileCode,
  variableClasses,
} from "../../apps/showcase/docs/tailwind.ts";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, expect } from "@playwright/test";
import { pack } from "../../scripts/pack.mjs";

// Copy only the fixture, then resolve the compiler, bundler and app from its own npm install.
const repo = resolve(import.meta.dirname, "../..");
const root = realpathSync(mkdtempSync(join(tmpdir(), "tact-consumer-")));
const releases = mkdtempSync(join(tmpdir(), "tact release-"));
const locked = JSON.parse(readFileSync(join(repo, "package-lock.json"), "utf8")).packages;
const dep = (name) => `${name}@${locked[`node_modules/${name}`].version}`;
const run = (...args) => execFileSync("npm", args, { cwd: root, stdio: "inherit" });
const install = (...deps) => run("install", "--prefer-offline", "--no-audit", "--no-fund", ...deps);
const local = createRequire(join(root, "package.json"));
const load = (name) => import(pathToFileURL(local.resolve(name)).href);

function inspectBundle({ output }) {
  const modules = output.flatMap((asset) => (asset.type === "chunk" ? Object.keys(asset.modules) : []));
  assert(!modules.some((id) => id.includes("lucide-react") || id.includes("@radix-ui/")));
  assert(
    !modules.some((id) => id.endsWith("@tact-ui/react/dist/components/menu.js")),
    "Unused Menu reached the consumer bundle",
  );
  for (const name of [
    "navigation",
    "charts",
    "line-chart",
    "drawer",
    "alert-dialog",
    "advanced-forms",
  ]) {
    assert(
      !modules.some((id) => id.endsWith(`@tact-ui/react/dist/components/${name}.js`)),
      `Unused ${name} reached the consumer bundle`,
    );
  }
  const icons = modules.filter((id) => id.includes("kubai-icons-react/dist/") && id.includes("/icons/"));
  console.log(
    "Bundled Kubai modules:",
    icons.map((id) => id.split("/dist/").pop()),
  );
  assert.deepEqual(
    icons.map((id) => id.split("/dist/").pop()).sort(),
    [
      ...["circle-check", "circle-x", "info", "triangle-alert"].map(
        (name) => `duotone/icons/${name}.js`,
      ),
      ...[
        "calendar",
        "check",
        "chevron-down",
        "chevron-left",
        "chevron-right",
        "minus",
        "plus",
        "x",
      ].map((name) => `line/icons/${name}.js`),
    ],
    "Only the notice, calendar, combobox, stepper, disclosure and close icons belong in this consumer",
  );
}

async function inspectPackage() {
  const catalog = JSON.parse(readFileSync(local.resolve("@tact-ui/react/catalog.json"), "utf8"));
  assert.equal(catalog.version, locked[""].version);
  assert(catalog.components.some((c) => c.exports.includes("DataTableRow") && c.props.length));
  assert(catalog.tokens["color.surface"]);
  assert.equal(catalog.guidelines, readFileSync(join(repo, "DESIGN.md"), "utf8"));
  for (const pkg of ["tokens", "react"]) {
    const dir = join(root, "node_modules/@tact-ui", pkg);
    assert.equal(JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).license, "MIT");
    assert.deepEqual(readFileSync(join(dir, "LICENSE")), readFileSync(join(repo, "LICENSE")));
  }
  writeFileSync(
    join(root, "entries.mjs"),
    `
    import * as react from "@tact-ui/react";
    import {Calendar} from "@tact-ui/react/calendar";
    import {Trend} from "@tact-ui/react/charts";
    import {DataTableRow} from "@tact-ui/react/data-table";
    import assert from "node:assert/strict";
    assert.equal(Calendar,react.Calendar);
    assert.equal(Trend,react.Trend);
    assert.equal(DataTableRow,react.DataTableRow);
  `,
  );
  execFileSync(process.execPath, [join(root, "entries.mjs")]);
  const dist = join(root, "node_modules/@tact-ui/react/dist");
  const compressed = gzipSync(readFileSync(join(dist, "styles.css"))).byteLength;
  console.log("Compressed component CSS (bytes)", compressed);
  assert(compressed < 12 * 1024, "Review CSS growth before raising the 12 KiB gzip budget");
  const directive = /^["']use client["']/;
  assert.doesNotMatch(readFileSync(join(dist, "index.js"), "utf8"), directive);
  for (const entry of ["card", "kbd", "navigation-layout", "form-layout", "charts"]) {
    assert.doesNotMatch(readFileSync(join(dist, `components/${entry}.js`), "utf8"), directive, entry);
  }
  for (const entry of [
    "icons",
    "components/navigation",
    "components/advanced-forms",
    "components/line-chart",
    "components/alert-dialog",
    "components/drawer",
    "components/data-table",
    "components/action-bar",
    "components/calendar",
    "components/date-field",
    "components/button",
    "components/dialog",
    "components/choices",
    "components/number-field",
    "components/autocomplete",
    "components/feedback",
    "components/avatar",
    "components/collapsible",
    "components/accordion",
    "components/popover",
    "components/progress",
  ]) {
    assert.match(readFileSync(join(dist, `${entry}.js`), "utf8"), directive, entry);
  }
  // Node can cache a failed require.resolve even after npm installs Tailwind for the second build.
  // Check the plain host's whole dependency tree without priming that cache.
  const installed = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8")).packages;
  for (const path of Object.keys(installed)) {
    assert.doesNotMatch(path, /(?:^|\/)node_modules\/(?:tailwindcss|next|lucide-react)$/);
  }
}

function installRelease() {
  const archive = pack(releases);
  const { version } = locked[""];
  assert.equal(archive, join(releases, `tact-ui-${version}.zip`));
  execFileSync("unzip", ["-q", archive], { cwd: releases });
  const folder = join(releases, `tact-ui-${version}`);
  const installer = join(folder, "install.mjs");
  const guide = readFileSync(join(folder, "README.md"), "utf8");
  assert(guide.includes(`tact-ui-${version}/install.mjs`), "Installer guide must match the release");
  const react = join(folder, `tact-ui-react-${version}.tgz`);
  const original = readFileSync(react);
  writeFileSync(react, "damaged");
  assert.throws(
    () => execFileSync(process.execPath, [installer], { cwd: root, stdio: "pipe" }),
    /Damaged archive/,
  );
  writeFileSync(react, original);
  // Exercise lockfile dispatch without depending on other package managers in CI.
  for (const [lock, manager] of [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lock", "bun"],
  ]) {
    const cwd = mkdtempSync(join(releases, "host-"));
    writeFileSync(join(cwd, "package.json"), "{}");
    writeFileSync(join(cwd, lock), "");
    writeFileSync(join(cwd, manager), '#!/bin/sh\necho "$@"', { mode: 0o755 });
    const result = execFileSync(process.execPath, [installer], {
      cwd,
      encoding: "utf8",
      env: { ...process.env, PATH: `${cwd}:${process.env.PATH}` },
    });
    const base = `file:./vendor/tact-ui/${version}/tact-ui`;
    assert.equal(
      result.split("\n")[0],
      `add ${base}-tokens-${version}.tgz ${base}-react-${version}.tgz`,
    );
    writeFileSync(join(cwd, "package-lock.json"), "{}");
    assert.throws(
      () => execFileSync(process.execPath, [installer], { cwd, stdio: "pipe" }),
      /Multiple package managers/,
    );
  }
  execFileSync(process.execPath, [installer], { cwd: root, stdio: "inherit" });
  const app = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  for (const name of ["tokens", "react"]) {
    const file = `tact-ui-${name}-${version}.tgz`;
    const path = `vendor/tact-ui/${version}/${file}`;
    assert.equal(app.dependencies[`@tact-ui/${name}`], `file:${path}`);
    assert.deepEqual(readFileSync(join(root, path)), readFileSync(join(releases, file)));
  }
  // Only the app and its local vendor files should be needed for a clean install.
  rmSync(releases, { force: true, recursive: true });
  run("ci", "--offline", "--no-audit", "--no-fund");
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
  const expectHiddenThumb = async (element) => {
    await page.mouse.move(1, 1);
    await expect
      .poll(() =>
        element.evaluate((el) => getComputedStyle(el, "::-webkit-scrollbar-thumb").backgroundColor),
      )
      .toBe("rgba(0, 0, 0, 0)");
  };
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
    const card = section.locator('[data-slot="card"]');
    await expect(card.getByRole("heading", { level: 2, name: "Invoices" })).toBeVisible();
    await expect(card).toHaveAttribute("data-size", theme === "light" ? "default" : "sm");
    await expect(card).toHaveCSS("background-color", rgb(tokens["color.surface"][theme]));
    await expect(card).toHaveCSS("border-top-color", rgb(tokens["color.border.subtle"][theme]));
    await expect(card).toHaveCSS("border-top-width", "1px");
    await expect(card).toHaveCSS("border-top-left-radius", `${tokens["radius.lg"][theme]}px`);
    await expect(card).toHaveCSS("box-shadow", "none");
    await expect(card).toHaveCSS("padding", tailwind ? "16px" : theme === "light" ? "20px" : "12px");
    const stack = section.locator(".tact-scrollbar");
    // The manifest flattens colors over the canvas. CSS keeps the thumb translucent.
    const thumb = await section.evaluate((node, foreground) => {
      const probe = document.createElement("span");
      probe.style.color = `color-mix(in srgb, ${foreground} 24%, transparent)`;
      node.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }, tokens["color.text.primary"][theme]);
    await stack.evaluate((el) => el.style.setProperty("max-height", "4rem"));
    assert.equal(await scrollbar(stack), "11px");
    await expectHiddenThumb(stack);
    await stack.hover();
    await expect(stack).toHaveCSS("--tact-thumb-y", thumb);
    await stack.evaluate((el) => el.scrollBy(0, 24));
    await expect(stack).toHaveJSProperty("scrollTop", 24);
    await expect(stack).toHaveCSS("--tact-thumb-y", thumb);
    await expectHiddenThumb(stack);
    // A consumer can keep its own geometry without changing the theme defaults.
    await stack.evaluate((el) => {
      el.style.setProperty("--tact-scrollbar-thickness", "6px");
      el.style.setProperty("--tact-scrollbar-grab", "12px");
    });
    assert.equal(await scrollbar(stack), "12px");
    assert.equal(
      await stack.evaluate((el) => getComputedStyle(el, "::-webkit-scrollbar-thumb").borderLeftWidth),
      "3px",
    );
    await stack.evaluate((el) => {
      el.style.removeProperty("--tact-scrollbar-thickness");
      el.style.removeProperty("--tact-scrollbar-grab");
      el.style.removeProperty("max-height");
    });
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
    const terms = section.getByRole("button", { name: "Payment terms" });
    await expect(terms).toHaveCSS("min-height", height);
    await expect(terms).toHaveCSS("font-family", family);
    await terms.press("Space");
    const panel = section.getByRole("region", { name: "Payment terms" });
    await expect(panel).toBeVisible();
    const keys = panel.locator("kbd > kbd");
    await expect(keys).toHaveText(["Shift", "Tab"]);
    await expect(keys.first()).toHaveCSS("font-family", family);
    await expect(keys.first()).toHaveCSS("color", rgb(tokens["color.text.primary"][theme]));
    await terms.press("Space");
    await expect(section.getByText("Due in 30 days")).toBeHidden();
    await section.getByRole("radio", { name: "Month" }).press("ArrowRight");
    await expect(section.getByRole("radio", { name: "Year" })).toBeChecked();
    const details = section.getByRole("button", { name: "Collection details" });
    await details.press("Enter");
    const progress = section.getByRole("progressbar", { name: "Invoices paid" });
    await expect(progress).toHaveAttribute("aria-valuenow", "3");
    await expect(progress.locator(".tact-progress-step")).toHaveCount(5);
    const owner = section.getByRole("button", { name: "View owner" });
    await owner.click();
    const popover = section.getByRole("dialog", { name: "Account owner" });
    await expect(popover).toHaveCSS("font-family", family);
    const avatar = popover.getByRole("img", { name: "Mia Santos" });
    await expect(avatar).toHaveText("MS");
    await expect(avatar).toHaveCSS("width", "44px");
    const done = popover.getByRole("button", { name: "Done" });
    await expect(done).toHaveCSS("min-height", height);
    await done.click();
    await expect(owner).toBeFocused();
    await details.click();
    await expect(progress).toBeHidden();
    await action.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "New invoice" });
    const save = dialog.getByRole("button", { name: "Save" });
    await expect(save).toHaveCSS("background-color", primary);
    await expect(save).toHaveCSS("min-height", height);
    await expect(save).toHaveCSS("font-family", family);
    assert.equal(await scrollbar(dialog), "11px");
    await expectHiddenThumb(dialog);
    await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
    await expect(dialog.getByRole("status")).toHaveText("Prices include tax.");
    await expect(dialog.locator(".tact-notice")).toHaveAttribute("data-tone", "information");
    await dialog.getByRole("button", { name: "Choose date" }).click();
    const calendar = section.getByRole("dialog", { name: "Choose date" });
    await expect(calendar.locator(".rdp-selected button")).toHaveCSS("background-color", primary);
    await calendar.getByText("16", { exact: true }).click();
    await expect(dialog.getByLabel("Due date")).toHaveValue("2027-02-16");
    await expect(dialog.getByRole("button", { name: "Choose date" })).toBeFocused();
    const customer = dialog.getByRole("combobox", { name: "Customer" });
    await customer.fill("Isla");
    const option = page.getByRole("option", { name: "Isla Coffee" });
    await expect(option).toHaveCSS("font-family", family);
    await expect(option).toHaveCSS("min-height", height);
    await option.click();
    await expect(customer).toHaveValue("Isla Coffee");
    const project = dialog.getByRole("combobox", { name: "Project" });
    await project.fill("Website");
    const launch = page.getByRole("option", { name: "Website launch" });
    await expect(launch).toHaveAccessibleDescription("Design");
    await launch.click();
    await expect(project).toHaveValue("Website launch");
    await expect(dialog.locator('input[name="project"]')).toHaveValue("launch");
    const quantity = dialog.getByRole("textbox", { name: "Quantity" });
    await quantity.press("ArrowUp");
    await expect(quantity).toHaveValue("2");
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

async function checkNotices(page) {
  const notices = page.locator(".notice-samples .tact-notice");
  await expect(notices).toHaveCount(10);
  const results = await notices.evaluateAll((nodes) => {
    // Composite the translucent Kubai fill over each actual notice before checking the mark.
    const ctx = document.createElement("canvas").getContext("2d");
    function luminance(...layers) {
      ctx.clearRect(0, 0, 1, 1);
      for (const color of layers) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
      }
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (byte) => {
        const c = byte / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
    }
    const ratio = (a, b) => Math.max(a / b, b / a);
    return nodes.map((node) => {
      const style = getComputedStyle(node);
      const bg = style.backgroundColor;
      const surface = luminance(bg);
      const icon = node.querySelector(".tact-status svg");
      const [action, dismiss] = node.querySelectorAll("button");
      return {
        text: ratio(surface, luminance(style.color)),
        action: ratio(surface, luminance(getComputedStyle(action).color)),
        dismiss: ratio(surface, luminance(getComputedStyle(dismiss).color)),
        mark:
          icon &&
          ratio(
            luminance(bg, getComputedStyle(icon.querySelector("path")).fill),
            luminance(getComputedStyle(icon.querySelector("[stroke]")).stroke),
          ),
      };
    });
  });
  for (const [index, sample] of results.entries()) {
    const notice = notices.nth(index);
    const tone = await notice.getAttribute("data-tone");
    const urgent = tone === "warning" || tone === "error";
    const colors = await notice.evaluate(
      (node, role) => {
        const style = getComputedStyle(node);
        const probe = document.createElement("span");
        probe.style.color = `var(--tact-color-${role})`;
        node.append(probe);
        const background = getComputedStyle(probe).color;
        probe.style.color = "var(--tact-color-border-subtle)";
        const border = getComputedStyle(probe).color;
        probe.remove();
        return { background, subtle: style.borderTopColor === border };
      },
      urgent ? `${tone}-background` : "surface",
    );
    await expect(notice).toHaveCSS("background-color", colors.background);
    await expect(notice).toHaveCSS("border-top-width", "1px");
    await expect(notice).toHaveCSS("border-radius", "12px");
    assert.equal(colors.subtle, !urgent);
    assert(sample.text >= 4.5 && sample.action >= 4.5 && sample.dismiss >= 3, tone);
    if (tone === "neutral") assert.equal(sample.mark, null);
    else assert(sample.mark >= 3, `${tone} mark contrast: ${sample.mark}`);
  }
  await page.emulateMedia({ forcedColors: "active" });
  const canvasText = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "CanvasText";
    document.body.append(probe);
    return getComputedStyle(probe).color;
  });
  for (const notice of await notices.all())
    await expect(notice).toHaveCSS("border-top-color", canvasText);
}

async function checkBuild(tailwind, browser) {
  console.log(tailwind ? "Existing Tailwind host" : "Plain React host");
  const { build, preview } = await load("vite");
  const plugins = [];
  if (tailwind) plugins.push((await load("@tailwindcss/postcss")).default({ base: root }));
  const css = tailwind ? '@import "tailwindcss" source(none);\n@source inline("p-2 p-4");\n' : "";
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
    await checkNotices(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    await server.close();
  }
}

// Build the copyable guide examples in isolation so the showcase cannot supply missing utilities.
async function checkGuide(browser, bridge) {
  const { build, preview } = await load("vite");
  const postcss = (await load("@tailwindcss/postcss")).default;
  const config = {
    root,
    configFile: false,
    logLevel: "error",
    css: { postcss: { plugins: [postcss({ base: root })] } },
  };
  const examples = bridge
    ? cards
    : [...cards.slice(0, 2), { name: "Variables", classes: variableClasses }];
  writeFileSync(join(root, "host.css"), bridge ? bridgeCSS : nativeCSS);
  writeFileSync(
    join(root, "index.html"),
    '<main></main><script type="module" src="/guide.tsx"></script>',
  );
  writeFileSync(join(root, "Profile.tsx"), profileCode);
  for (const sample of examples) {
    writeFileSync(join(root, `${sample.name}.tsx`), cardCode(sample.classes));
  }
  writeFileSync(
    join(root, "guide.tsx"),
    `import "./host.css";
import { createRoot } from "react-dom/client";
import { Profile } from "./Profile";
${examples.map(({ name }) => `import { Digest as ${name} } from "./${name}";`).join("\n")}
createRoot(document.querySelector("main")!).render(<>
  ${examples.map(({ name }) => `<${name} />`).join("\n")}
  <Profile />
</>);`,
  );
  await build(config);
  const server = await preview({ ...config, preview: { host: "127.0.0.1", port: 0 } });
  const page = await browser.newPage();
  try {
    await page.goto(server.resolvedUrls.local[0]);
    const samples = page.locator(".tact-card");
    await expect(samples).toHaveCount(3);
    await expect(samples.nth(0)).toHaveCSS("padding", "20px");
    await expect(samples.nth(1)).toHaveCSS("padding", "24px");
    await expect(samples.nth(2)).toHaveCSS("padding", "24px");
    const backgrounds = new Set();
    for (const [theme, corners, radius] of [
      ["light", "round", "16px"],
      ["dark", "sharp", "6px"],
    ]) {
      await page.locator("main").evaluate(
        (node, [theme, corners]) => {
          node.dataset.tactTheme = theme;
          node.dataset.tactCorners = corners;
        },
        [theme, corners],
      );
      await expect(samples.nth(0)).toHaveCSS("border-radius", radius);
      await expect(samples.nth(1)).toHaveCSS("border-radius", "8px");
      await expect(samples.nth(2)).toHaveCSS("border-radius", radius);
      const color = await samples.nth(2).evaluate((node) => {
        const probe = document.createElement("span");
        probe.style.backgroundColor = "var(--tact-color-surface-subtle)";
        node.append(probe);
        const expected = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return expected;
      });
      await expect(samples.nth(2)).toHaveCSS("background-color", color);
      backgrounds.add(color);
    }
    assert.equal(backgrounds.size, 2);
    for (const width of [320, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const columns = await page
        .locator("form")
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns);
      assert.equal(columns.split(" ").length, width === 320 ? 1 : 2);
    }
    console.log("Tailwind guide passed", bridge ? "with bridge" : "without bridge");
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
  install(...["react", "react-dom", "@types/react", "@types/react-dom", "typescript", "vite"].map(dep));
  installRelease();
  await inspectPackage();
  run("exec", "--offline", "--", "tsc");
  browser = await chromium.launch();
  await checkBuild(false, browser);
  install(dep("tailwindcss"), dep("@tailwindcss/postcss"), dep("postcss"));
  await checkBuild(true, browser);
  await checkGuide(browser, false);
  await checkGuide(browser, true);
  console.log("Both packed-package consumers passed.");
} finally {
  await browser?.close();
  rmSync(releases, { recursive: true, force: true });
  rmSync(root, { recursive: true, force: true });
}
