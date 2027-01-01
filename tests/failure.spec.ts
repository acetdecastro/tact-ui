import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saved = (page: Page) => page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));

for (const [route, entry, subject] of [
  ["marketing", "How it works", "Reading history"],
  ["reader", "Settings", "Reading history"],
  ["dashboard", "Settings", "Invoices"],
  ["invoices", "Settings", "Invoices"],
  ["relay", "Appearance", "Workspace"],
]) {
  test(`${route} previews errors, warnings and recovery without saving changes`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 610 });
    await page.goto(`/examples/${route}`);
    await button(page, entry).click();
    const before = await saved(page);
    const toggle = button(page, "Simulate failure");
    await toggle.click();
    const error = button(page, "Error"),
      warning = button(page, "Warning");
    await error.click();
    await expect(page.getByText(`${subject} couldn’t sync.`, { exact: true })).toBeVisible();
    await expect(page.locator('.tact-notice[data-tone="error"] .kubai-icon-circle-x')).toBeVisible();
    await warning.click();
    await expect(
      page.locator('.tact-notice[data-tone="warning"] .kubai-icon-triangle-alert'),
    ).toBeVisible();
    await expect(page.locator('.tact-notice[data-tone="error"]')).toHaveCount(0);
    await expect(button(page, "Retry")).toBeInViewport({ ratio: 0.99 });
    await button(page, "Retry").click();
    await expect(warning).toBeFocused();
    await expect(page.getByText(`${subject} synced.`, { exact: true })).toBeVisible();
    await button(page, "Dismiss simulation").click();
    await expect(warning).toBeFocused();
    await expect(button(page, "Retry")).toHaveCount(0);
    await error.click();
    await toggle.click();
    await toggle.click();
    await expect(error).toBeVisible();
    await expect(button(page, "Retry")).toHaveCount(0);
    expect(await saved(page)).toEqual(before);
  });
}

test("Relay workspace offers the same simulation from the account menu", async ({ page }) => {
  await page.goto("/examples/relay");
  await button(page, "Sign in").click();
  await page.locator(".relay-account").click();
  await page.getByRole("menuitem", { name: "Display settings" }).press("Enter");
  const settings = page.getByRole("dialog", { name: "Display settings" });
  await expect(settings.and(page.locator(":focus-within"))).toBeVisible();
  await button(page, "Simulate failure").press("Enter");
  await button(page, "Error").press("Enter");
  await button(page, "Retry").press("Enter");
  await expect(button(page, "Error")).toBeFocused();
  await expect(page.getByText("Workspace synced.", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".relay-account")).toBeFocused();
});
