import { expect, test, type Page } from "@playwright/test";
import { openGuide, openPreview, pauseClock } from "./preview";

// Start mount-time previews via client navigation. A direct visit would either
// race the preview deadline or freeze the initial hydration along with it.
async function startExample(page: Page, view: string) {
  await openGuide(page, "/examples");
  await pauseClock(page);
  await page.locator(`main a[href="/examples/${view}"]`).press("Enter");
}

for (const [view, label, content] of [
  ["reader", "Loading reading sessions", "Log reading"],
  ["invoices", "Loading invoices", "Invoice tools"],
  ["dashboard", "Loading overview", "View all"],
  ["relay", "Loading workspace", "New task"],
] as const) {
  test(`${view} reserves space for one second before revealing data`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.clock.install();
    if (view === "relay") {
      const signIn = page.getByRole("button", { name: "Sign in", exact: true });
      await page.goto("/examples/relay");
      await expect(signIn).toBeEnabled();
      await pauseClock(page);
      await signIn.press("Enter");
    } else {
      await startExample(page, view);
    }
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
    await page.clock.runFor(999);
    await expect(shape).toBeVisible();
    await page.clock.runFor(1);
    await expect(status).toHaveCount(0);
    await expect(shape).toHaveCount(0);
    await expect(
      page.getByRole(view === "dashboard" ? "link" : "button", { name: content, exact: true }).first(),
    ).toBeVisible();
  });
}
test("Replay keeps the placeholder still under reduced motion and forced colors", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await openPreview(page, "skeleton");
  await pauseClock(page);
  await page.getByRole("button", { name: "Reset example" }).press("Enter");
  const preview = page.locator(".guide-preview");
  const shape = preview.locator(".tact-skeleton").first();
  await expect(shape).toHaveCSS("animation-name", "none");
  await page.clock.runFor(1600);
  await expect(preview.getByText("The Creative Act")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference", forcedColors: "active" });
  await preview.getByRole("button", { name: "Replay loading" }).press("Enter");
  await expect(shape).toHaveCSS("animation-name", "none");
  await preview.getByRole("button", { name: "Show content" }).press("Enter");
  await expect(shape).toHaveCount(0);
});

test("Preview loading can be switched off per product in this tab", async ({ page }) => {
  await page.clock.install();
  await page.goto("/examples/invoices");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Demo controls" }).click();
  const toggle = page.getByRole("switch", { name: "Preview loading" });
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await startExample(page, "dashboard");
  await expect(page.getByRole("figure", { name: "Monthly payments" })).toBeVisible();
  await expect(page.locator(".data-preview")).toHaveCount(0);
  await page.clock.resume();
  await startExample(page, "reader");
  await expect(page.locator(".data-preview-content")).toBeVisible();
});
