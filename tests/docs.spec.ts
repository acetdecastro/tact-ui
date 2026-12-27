import { test, expect } from "@playwright/test";

test("search shortcut, component preview controls and clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: /Search with Command/ }).click();
  const field = page.getByRole("combobox", { name: "Search documentation" });
  await expect(field).toBeFocused();
  await field.fill("absent");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /Search with Command/ })).toBeFocused();
  await page.keyboard.press("Control+k");
  await field.fill("button");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/components\/button$/);
  const log = page.getByRole("button", { name: "Log 5 min" });
  await expect(log).toHaveCSS("min-height", "44px");
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await expect(log).toHaveCSS("min-height", "36px");
  await log.click();
  await expect(page.getByText("15 min today", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reset example" }).click();
  await expect(page.getByText("10 min today", { exact: true })).toBeVisible();
  const copy = page.getByRole("button", { name: "Copy code" });
  await copy.click();
  await expect(copy.locator(".tact-check")).toBeVisible();
  await expect(page.getByText("Copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('from "@tact-ui/react"');
});
test("documentation navigation works at narrow widths", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Colors" }).click();
  await expect(page.locator("h1")).toHaveText("Colors");
  await expect(page.getByRole("dialog")).toBeHidden();
});
test("Kubai stroke and size controls, default stillness, an opt-in animation and reduced motion", async ({
  page,
}) => {
  await page.goto("/docs/iconography");
  await expect(page.locator(".icon-grid svg")).toHaveCount(6);
  await page.getByRole("combobox", { name: /Size/ }).click();
  await page.getByRole("option", { name: "48", exact: true }).click();
  await expect(page.locator(".icon-grid svg").first()).toHaveAttribute("width", "48");
  await page.getByRole("combobox", { name: /Line stroke/ }).click();
  await page.getByRole("option", { name: "2", exact: true }).click();
  await expect(page.locator(".icon-grid .kubai-line path").first()).toHaveAttribute("stroke-width", "2");
  const download = page.getByRole("button", { name: "Download example" });
  const glyph = download.locator("svg");
  // Kubai initializes identity transforms independently of motion. Only the
  // Download animation draws/erases line segments via stroke-dasharray.
  const animated = () => glyph.locator("[stroke-dasharray]").count();
  await download.hover({ position: { x: 10, y: 12 } });
  await page.waitForTimeout(120);
  expect(await animated()).toBe(0);
  const motion = page.getByRole("switch");
  await motion.click();
  await download.hover({ position: { x: 10, y: 12 } });
  await expect.poll(animated, { intervals: [16, 32, 64] }).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await motion.click();
  await page.keyboard.press("Tab");
  await expect(download).toBeFocused();
  await page.waitForTimeout(120);
  expect(await animated()).toBe(0);
  await expect(download).toHaveCSS("outline-style", "solid");
  const file = page.waitForEvent("download");
  await download.press("Enter");
  expect((await file).suggestedFilename()).toBe("Locks.tsx");
});

test("gallery switches the live example and opens its source", async ({ page }) => {
  await page.goto("/components");
  await page.getByRole("combobox", { name: "Preview component" }).click();
  await page.getByRole("option", { name: "Dialog", exact: true }).click();
  await page.getByRole("link", { name: "View guide" }).click();
  await expect(page.locator("h1")).toHaveText("Dialog");
  await expect(page.locator("pre")).toContainText("function DialogExample");
});
