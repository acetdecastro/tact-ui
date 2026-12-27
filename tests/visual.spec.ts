import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { articles, slug, allComponents } from "../apps/showcase/docs/routes";

const captures = resolve(import.meta.dirname, "../docs/screenshots");
const routes = ["marketing", "reader", "invoices", "dashboard"];
const widths = [320, 390, 768, 1024, 1440];
async function accessible(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const violations = result.violations.map((item) => [
    item.id,
    item.nodes.map((node) => [node.target, node.failureSummary]),
  ]);
  expect.soft(violations, page.url()).toEqual([]);
}
async function settle(page: Page) {
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode()));
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect.soft(width, page.url()).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
}
test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((e) => e.message)).toEqual([]);
  expect(
    (await page.consoleMessages()).filter((m) => m.type() === "error").map((m) => m.text()),
  ).toEqual([]);
});
for (const route of routes) {
  test(`${route} at five widths and both appearances`, async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      for (const width of widths) {
        await page.setViewportSize({ width, height: width < 400 ? 844 : 900 });
        await page.goto(`/examples/${route}`);
        await settle(page);
        await page.screenshot({
          path: resolve(captures, `${route}-${width}-${colorScheme}.png`),
          fullPage: true,
          animations: "disabled",
        });
        if (width === 390 || width === 1440) await accessible(page);
      }
    }
  });
}
test("foundation pages fit a phone and the introduction works in both themes", async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const colorScheme = width === 320 ? "dark" : "light";
    await page.emulateMedia({ colorScheme });
    for (const path of [
      "/",
      "/components",
      "/examples",
      ...articles.map((name) => `/docs/${slug(name)}`),
    ]) {
      await page.goto(path);
      await settle(page);
      if (path === "/")
        await page.screenshot({
          path: resolve(captures, `introduction-${width}-${colorScheme}.png`),
          fullPage: true,
        });
      if (width === 320 || ["/", "/docs/iconography"].includes(path)) await accessible(page);
    }
  }
});
test("the typography guide renders all four local Sunghyun Sans weights", async ({ page }) => {
  const files: string[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "font" && response.ok()) files.push(response.url());
  });
  await page.goto("/docs/typography");
  await settle(page);
  const samples = page.getByText("Reading 24", { exact: true });
  await expect(samples).toHaveCount(4);
  const weights = ["400", "500", "600", "700"];
  for (const [index, weight] of weights.entries()) {
    await expect(samples.nth(index)).toHaveCSS("font-weight", weight);
    await expect(samples.nth(index)).toHaveCSS("font-family", /^"Sunghyun Sans",/);
  }
  const loaded = await page.evaluate(() =>
    [...document.fonts]
      .filter((face) => face.family.includes("Sunghyun Sans") && face.status === "loaded")
      .map((face) => face.weight)
      .sort(),
  );
  expect(loaded).toEqual(weights);
  expect(files).toHaveLength(4);
  for (const file of files) expect(new URL(file).origin).toBe(new URL(page.url()).origin);
});
test("component previews, source and accessible narrow layouts", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const name of allComponents) {
    await page.goto(`/components/${slug(name)}`);
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator(".guide-preview")).toBeVisible();
    await expect(page.locator("pre")).toContainText(`function ${name}Example`);
    await settle(page);
    await accessible(page);
  }
});
test("field error inside an open dialog", async ({ page }) => {
  await page.goto("/examples/reader");
  await page.getByRole("button", { name: "Log reading" }).click();
  await page.getByRole("button", { name: "Save session" }).click();
  await expect(page.getByRole("alert")).toContainText("whole number");
  await accessible(page);
});
test("basic reading order is available before hydration", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  for (const [route, item] of [
    ["/examples/invoices", "INV-1048"],
    ["/examples/reader", "24 min"],
    ["/components/button", "Log 5 min"],
  ]) {
    await page.goto(route);
    await expect(page.locator("main")).toContainText(item);
    await expect(page.locator("main .kubai-icon").first()).toBeVisible();
  }
  await page.close();
});
