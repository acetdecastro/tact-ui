import { expect, test, type Page } from "@playwright/test";
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function signIn(p: Page) {
  await p.goto("/examples/relay?view=tasks");
  await button(p, "Sign in").click();
  await expect(p.locator("h1")).toHaveText("Tasks");
}
async function save(p: Page, name: string) {
  await button(p, "Views").click();
  await p.getByLabel("View name").fill(name);
  await button(p, "Save current view").click();
  await expect(button(p, name)).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(button(p, "Views")).toBeFocused();
}
test("palette navigates to projects and task views disappear at sign-out", async ({ page }) => {
  await signIn(page);
  const search = page.getByRole("searchbox", { name: "Search tasks" });
  await page.keyboard.press("Control+/");
  await expect(search).toBeFocused();
  await search.fill("Approve");
  await save(page, "Review queue");
  await page.reload();
  await button(page, "Views").click();
  await button(page, "Review queue").click();
  await expect(search).toHaveValue("Approve");
  await expect(button(page, "Views")).toBeFocused();
  await page.keyboard.press("Control+k");
  const field = page.getByRole("searchbox", { name: "Search commands" });
  await expect(field).toBeFocused();
  await field.fill("website launch");
  await field.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toHaveText("Website launch");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Website launch");
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(button(page, "Sign in")).toBeVisible();
  await page.goto("/examples/relay?view=tasks");
  await button(page, "Sign in").click();
  await button(page, "Views").click();
  await expect(page.getByLabel("View name")).toBeVisible();
  await expect(button(page, "Review queue")).toHaveCount(0);
});
test("invoice range and customers survive restoring a view and context actions open details", async ({
  page,
}) => {
  await page.goto("/examples/invoices");
  await button(page, "Filters").click();
  const dialog = page.getByRole("dialog", { name: "Invoice filters" });
  await dialog.getByRole("button", { name: "Customers" }).click();
  await page.getByRole("checkbox", { name: "Forma Studio" }).click();
  await page.getByRole("checkbox", { name: "Isla Coffee" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog.getByRole("button", { name: "Customers" })).toBeFocused();
  await dialog.getByLabel("Start date", { exact: true }).fill("2027-01-26");
  await dialog.getByLabel("End date", { exact: true }).fill("2027-01-28");
  await button(page, "Apply filters").click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await save(page, "Two customers");
  await button(page, "Reset filters").click();
  await expect(page.locator("tbody tr")).toHaveCount(6);
  await button(page, "Views").click();
  await button(page, "Two customers").click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await button(page, "INV-1048").click({ button: "right" });
  await page.getByRole("menuitem", { name: "View details" }).click();
  await expect(page.getByRole("dialog", { name: "INV-1048" })).toBeVisible();
});
test("payment data points support keyboard inspection", async ({ page }) => {
  await page.goto("/examples/dashboard");
  const points = page.getByRole("figure", { name: "Monthly payments" }).getByRole("button");
  await expect(points).toHaveCount(6);
  await points.first().press("End");
  await expect(points.last()).toBeFocused();
  await points.last().press("Enter");
  await expect(page.locator(".tact-line-chart output")).toContainText("₱126,000.00");
  await points.last().press("Escape");
  await expect(page.locator(".tact-line-chart output")).toHaveCount(0);
});
test("Folio validates imports and edits authors without losing Undo", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/examples/reader");
  await button(page, "History").click();
  await button(page, "Import").click();
  const file = page.getByLabel("Session file");
  const upload = (minutes: number) =>
    file.setInputFiles({
      name: "log.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify([{ title: "Test book", author: "A Lee", minutes }])),
    });
  await upload(0);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(button(page, "Add sessions")).toBeDisabled();
  await upload(12);
  await button(page, "Add sessions").click();
  await page.getByRole("button", { name: /^Edit author of Test book,/ }).click();
  const input = page.getByRole("textbox", { name: "author of Test book" });
  await input.fill("B Lee");
  await input.press("Enter");
  await expect(page.getByRole("button", { name: /^Edit author of Test book,/ })).toHaveText("B Lee");
  await button(page, "Undo").click();
  await expect(page.getByRole("button", { name: /^Edit author of Test book,/ })).toHaveText("A Lee");
});
