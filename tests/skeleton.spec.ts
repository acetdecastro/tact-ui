import { expect, test } from "@playwright/test";
import { openPreview, pauseClock } from "./preview";

for (const [view, label, content] of [
  ["reader", "Loading reading sessions", "Log reading"],
  ["invoices", "Loading invoices", "Invoice tools"],
  ["dashboard", "Loading overview", "View all"],
  ["relay", "Loading workspace", "New task"],
] as const) {
  test(`${view} reserves space for one second before revealing data`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    if (view === "relay") {
      // Relay renders its form only after hydration. Its preview timer starts
      // on sign-in, so leave the clock running until the form is interactive.
      await page.clock.install();
      await page.goto("/examples/relay");
      const signIn = page.getByRole("button", { name: "Sign in", exact: true });
      await expect(signIn).toBeEnabled();
      await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 10000)));
      await signIn.press("Enter");
    } else {
      await pauseClock(page);
      await page.goto(`/examples/${view}`);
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
  await pauseClock(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPreview(page, "skeleton");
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
