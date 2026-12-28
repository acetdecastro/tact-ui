import { expect, test, type Page } from "@playwright/test";
import { openPreview } from "./preview";

async function pauseClock(page: Page) {
  const start = new Date("2027-01-04T12:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 10000));
}

for (const [view, label, content] of [
  ["reader", "Loading reading sessions", "Log reading"],
  ["invoices", "Loading invoices", "Export invoices"],
  ["dashboard", "Loading overview", "View all"],
  ["relay", "Loading workspace", "New task"],
] as const) {
  test(`${view} reserves space for one second before revealing data`, async ({ page }) => {
    await pauseClock(page);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(`/examples/${view}`);
    if (view === "relay")
      await page.getByRole("button", { name: "Sign in", exact: true }).press("Enter");
    const status = page.getByRole("status").filter({ hasText: label });
    await expect(status).toBeAttached();
    const shape = page.locator("main [aria-busy=true] .tact-skeleton").first();
    await expect(shape).toBeVisible();
    await expect(shape).toHaveAttribute("aria-hidden", "true");
    await expect(shape).toHaveCSS("animation-name", "tact-skeleton-pulse");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(
      page.getByRole(view === "dashboard" ? "link" : "button", { name: content, exact: true }),
    ).toBeHidden();
    await page.clock.runFor(900);
    await expect(shape).toBeVisible();
    await page.clock.resume();
    await expect(status).toHaveCount(0);
    await expect(shape).toHaveCount(0);
    await expect(
      page.getByRole(view === "dashboard" ? "link" : "button", { name: content, exact: true }).first(),
    ).toBeVisible();
  });
}
test("Replay keeps the placeholder still under reduced motion and forced colors", async ({ page }) => {
  await pauseClock(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPreview(page, "skeleton");
  const preview = page.locator(".guide-preview");
  const shape = preview.locator(".tact-skeleton").first();
  await expect(shape).toHaveCSS("animation-name", "none");
  await page.clock.resume();
  await expect(preview.getByText("The Creative Act")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference", forcedColors: "active" });
  await preview.getByRole("button", { name: "Replay loading" }).press("Enter");
  await expect(shape).toHaveCSS("animation-name", "none");
  await preview.getByRole("button", { name: "Show content" }).press("Enter");
  await expect(shape).toHaveCount(0);
});

test("Preview loading can be switched off per product in this tab", async ({ page }) => {
  await page.goto("/examples/invoices");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Demo controls" }).click();
  const toggle = page.getByRole("switch", { name: "Preview loading" });
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await pauseClock(page);
  await page.goto("/examples/dashboard");
  await expect(page.getByRole("figure", { name: "Monthly payments" })).toBeVisible();
  await expect(page.locator(".data-preview")).toHaveCount(0);
  await page.goto("/examples/reader");
  await expect(page.locator(".data-preview-content")).toBeVisible();
});
