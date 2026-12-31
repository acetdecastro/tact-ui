import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, renameSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { verifyShared } from "./shared-waitlist.mjs";
import { pack, packStarters, packSwift } from "../../scripts/pack.mjs";

const directory = realpathSync(mkdtempSync(join(tmpdir(), "rezly-consumer-")));
const app = join(directory, "waitlist");
const browser = await chromium.launch();
// Vite preview sets NODE_ENV to production. Keep build tools installed on subsequent upgrades.
const installEnv = { ...process.env, npm_config_include: "dev" };
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: app, stdio: "inherit", env: installEnv });

async function checkLayout(page) {
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 810 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
      });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (width !== 320 && width !== 1440) continue;
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
        [],
      );
    }
  }
}

async function verify(bundle, current, previousStorage) {
  run(process.execPath, join(bundle, "install.mjs"));
  const version = JSON.parse(readFileSync(join(bundle, "release.json"))).version;
  for (const name of ["react", "tokens"]) {
    const installed = join(app, "node_modules/@tact-ui", name, "package.json");
    assert.equal(JSON.parse(readFileSync(installed)).version, version);
  }
  run("npm", "run", "build", "--", "--logLevel", "error");
  const local = createRequire(join(app, "package.json"));
  const { preview } = await import(pathToFileURL(local.resolve("vite")).href);
  const host = await preview({ root: app, configFile: false, preview: { host: "127.0.0.1", port: 0 } });
  const { origin } = new URL(host.resolvedUrls.local[0]);
  // Vite picks a fresh port. Transfer the earlier install's real storage without parsing or rewriting it.
  const context = await browser.newContext({
    viewport: { width: 320, height: 780 },
    colorScheme: "light",
    storageState: previousStorage && {
      cookies: [],
      origins: [{ origin, localStorage: previousStorage }],
    },
  });
  const page = await context.newPage();
  const issues = [];
  page.on("pageerror", (error) => issues.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const waiting = page.getByRole("radio", { name: "Waiting" });
  const seated = page.getByRole("radio", { name: "Seated" });
  const search = page.getByRole("searchbox");
  const totals = page.locator(".totals > div");
  const guest = "Morgan Thompson";
  const other = "Ainsley Reynold Williams de Vera";
  const name = page.getByLabel("Guest name");
  async function add(guestName) {
    await button("Add party").click();
    await expect(name).toBeFocused();
    await expect(name).toHaveValue("");
    await expect(page.getByLabel("Party size")).toHaveValue("2");
    await expect(button("Join waitlist")).toBeDisabled();
    await name.fill(guestName);
    await button("Join waitlist").click();
    await expect(button(`Seat ${guestName}`)).toBeVisible();
  }

  try {
    await page.goto(origin);
    if (current) await expect(button("Add party")).toHaveCSS("background-color", "rgb(7, 95, 98)");
    if (!previousStorage) {
      await expect(page.getByText("Nobody waiting")).toBeVisible();
      const introduction = page.locator(".tact-empty");
      await expect(introduction.locator(".place-card")).toHaveAttribute("aria-hidden", "true");
      await expect(introduction.getByRole("button", { name: "Add party" })).toBeInViewport();
      await expect(search).toBeHidden();
      await checkLayout(page);
      await page.setViewportSize({ width: 320, height: 780 });
      await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
      await seated.click();
      await expect(page.locator(".queue")).toHaveCSS("animation-name", "none");
      await button("Show waiting").press("Enter");
      await expect(waiting).toBeFocused();
      await button("Add party").press("Enter");
      await expect(name).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(button("Add party")).toBeFocused();
      await add(guest);
      await expect(page.getByText(`${guest} joined the waitlist.`)).toBeVisible();
      await expect(page.locator("header").getByRole("button", { name: "Add party" })).toBeFocused();
      await expect(search).toBeVisible();
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await add(other);
      await button(`Seat ${guest}`).press("Enter");
      await expect(button(`Seat ${other}`)).toBeFocused();
      await page.reload();
    }
    // Both a reload and a dependency upgrade must preserve each party's status.
    await expect(button(`Seat ${other}`)).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByText("2 guests", { exact: true })).toBeVisible();
    await expect(totals).toHaveText([/Parties waiting\s*1$/, /Guests waiting\s*2$/]);
    await seated.click();
    await button(`Return ${guest}`).press("Enter");
    await expect(seated).toBeFocused();
    await waiting.click();
    await search.fill("no match");
    await button("Clear search").press("Enter");
    await expect(search).toBeFocused();
    await expect(page.getByRole("listitem")).toHaveCount(2);
    await expect(totals).toHaveText([/Parties waiting\s*2$/, /Guests waiting\s*4$/]);
    await checkLayout(page);
    await button(`Seat ${guest}`).press("Enter");
    await expect(button(`Seat ${other}`)).toBeFocused();
    await seated.click();
    const snapshot = (await context.storageState()).origins.find((item) => item.origin === origin);
    assert(snapshot?.localStorage.length);
    const clear = button("Clear seated parties");
    await clear.click();
    await expect(button("Cancel")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(clear).toBeFocused();
    await clear.click();
    await button("Clear seated").click();
    await expect(page.getByText("No parties seated")).toBeVisible();
    await expect(seated).toBeFocused();
    await button("Show waiting").click();
    await expect(waiting).toBeFocused();
    await expect(button(`Seat ${other}`)).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(1);

    await button("Add party").click();
    await name.fill("Cancelled");
    await button("Increase value").click();
    await button("Cancel").click();
    await expect(button("Add party")).toBeFocused();
    await add("Kai Reyes");
    await expect(page.getByRole("listitem")).toHaveCount(2);

    await page.evaluate(() => localStorage.setItem("rezly.waitlist.v1", "invalid"));
    await page.reload();
    await expect(button("Retry")).toBeVisible();
    await expect(button("Add party")).toBeDisabled();
    assert.equal(await page.evaluate(() => localStorage.getItem("rezly.waitlist.v1")), "invalid");
    await page.evaluate(() => localStorage.removeItem("rezly.waitlist.v1"));
    await button("Retry").click();
    await expect(waiting).toBeFocused();
    await expect(page.getByText("Nobody waiting")).toBeVisible();
    assert.deepEqual(issues, []);
    console.log("Verified waitlist against", version, previousStorage ? "with prior app data" : "");
    return snapshot.localStorage;
  } finally {
    await context.close();
    await host.close();
  }
}

try {
  const zip = pack(directory);
  packSwift(directory);
  const starters = packStarters(directory);
  // Exercise the allowlist from the actual distribution, including the loopback service.
  execFileSync("unzip", ["-q", starters, "-d", directory]);
  renameSync(join(starters.slice(0, -4), "web"), app);
  const previous = process.env.TACT_PREVIOUS_RELEASE;
  const previousStorage = previous ? await verify(resolve(previous), false) : undefined;
  execFileSync("unzip", ["-q", zip, "-d", directory]);
  await verify(zip.slice(0, -4), true, previousStorage);
  await verifyShared(app);
} finally {
  await browser.close();
  rmSync(directory, { recursive: true, force: true });
}
