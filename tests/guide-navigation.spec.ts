import { expect, test } from "@playwright/test";
import { openGuide } from "./preview";

test.describe("native guide navigation", () => {
  test.use({ javaScriptEnabled: false });

  for (const path of ["/docs/design-tokens", "/components", "/components/button"]) {
    test(`Skip to content bypasses the index on ${path} before hydration`, async ({
      page,
      browserName,
    }) => {
      await page.goto(path);
      // WebKit on macOS uses Option+Tab to include links in keyboard navigation.
      const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
      await page.keyboard.press(tab);
      await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
      const heading = await page.locator("main h1").boundingBox();
      const header = await page.locator(".guide-head").boundingBox();
      if (!heading || !header) throw new Error("Missing guide heading or header");
      expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height);
      await page.keyboard.press(tab);
      await expect(page.locator("article :focus")).toHaveCount(1);
    });
  }
});

test("deep links reveal the selected guide without moving the article or its focus", async ({
  page,
}) => {
  const index = page.getByRole("navigation", { name: "Component index" });
  const selected = index.locator('[aria-current="page"]');
  await page.goto("/components/pagination");
  await expect(selected).toHaveText("Pagination");
  await expect(selected).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await page.goto("/components/button#props");
  await expect(selected).toHaveText("Button");
  await expect(selected).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#props")).toBeInViewport();
  await expect(page.locator("#props")).toBeFocused();
});

test("the mobile drawer opens at its controls and the desktop index tracks the guide on resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await openGuide(page, "/components/pagination");
  const open = page.getByRole("button", { name: "Open navigation" });
  await open.click();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await expect(drawer.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();

  await page.setViewportSize({ width: 1280, height: 800 });
  const index = page.getByRole("navigation", { name: "Component index" });
  await expect(index.locator('[aria-current="page"]')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
