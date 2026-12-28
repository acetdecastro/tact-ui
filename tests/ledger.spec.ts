import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { openPreview } from "./preview";

const invoices = "/examples/invoices";
const dashboard = "/examples/dashboard";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });
async function select(page: Page, name: string, value: string) {
  await page.getByRole("combobox", { name, exact: true }).click();
  await page.getByRole("option", { name: value, exact: true }).click();
}

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
  expect(
    (await page.consoleMessages()).filter((m) => m.type() === "error").map((m) => m.text()),
  ).toEqual([]);
});

test("the month controls payments, status, totals, and the paid invoice list", async ({ page }) => {
  await page.goto(dashboard);
  await expect(page.getByRole("region", { name: "January 2027 totals" })).toContainText("₱126,000.00");
  const row = page.getByRole("button", { name: /Forma Studio.*INV-1048/ });
  await row.click();
  const dialog = page.getByRole("dialog", { name: "INV-1048" });
  await expect(dialog).toContainText("₱48,000.00");
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
  await select(page, "Month", "December 2026");
  await expect(page.getByRole("region", { name: "December 2026 totals" })).toContainText("₱107,000.00");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await link(page, "View all").click();
  await expect(page).toHaveURL(/invoices\?paidIn=2026-12$/);
  await expect(page.getByRole("table")).toContainText("INV-1029");
  await expect(page.getByRole("navigation", { name: "Pagination" })).toContainText("1–1 of 1 invoice");
});

test("validation and creation preserve centavos and carry over between routes", async ({ page }) => {
  await page.goto(dashboard);
  await button(page, "New invoice").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Amount (₱)").fill("1.234");
  await dialog.getByLabel("Due date").fill("2027-01-29");
  await button(page, "Create invoice").click();
  await expect(dialog.getByRole("alert")).toHaveCount(3);
  await dialog.getByLabel("Amount (₱)").fill("1012.99");
  await dialog.getByLabel("Customer").fill("Pineapple Supply");
  await dialog.getByLabel("Due date").fill("2027-01-30");
  await button(page, "Create invoice").click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("status")).toContainText("INV-1049 created");
  await expect(page.getByRole("region", { name: "January 2027 totals" })).toContainText("₱85,512.99");
  await link(page, "Invoices").click();
  const row = page.getByRole("row").filter({ hasText: "Pineapple Supply" });
  await expect(row).toContainText("Pending");
  await expect(row).toContainText("₱1,012.99");
  await page.reload();
  await expect(row).toBeVisible();
  await button(page, "INV-1049").click();
  await expect(dialog).toContainText("Pineapple Supply");
});

test("combined filters, an empty result and the export share one scope", async ({ page }) => {
  await page.goto(invoices);
  const search = page.getByRole("searchbox", { name: "Search invoices" });
  await search.fill("  Studio");
  await select(page, "Status", "Paid");
  await select(page, "Date", "January 2027");
  const pagination = page.getByRole("navigation", { name: "Pagination" });
  await expect(pagination).toContainText("1–2 of 2 invoices");
  await expect(page.locator(".ledger-results")).toContainText("2 invoices");
  await expect(button(page, "Reset filters")).toBeVisible();
  const download = page.waitForEvent("download");
  await button(page, "Export invoices").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("invoices.csv");
  const csv = await readFile(await file.path(), "utf8");
  expect(csv.split("\r\n")).toHaveLength(3);
  expect(csv).toContain('INV-1048,"Forma Studio",2027-01-28,2027-01-31,Paid,48000.00');
  await select(page, "Status", "Overdue");
  await expect(page.getByRole("heading", { name: "No matching invoices" })).toBeVisible();
  await expect(button(page, "Export invoices")).toBeDisabled();
  await button(page, "Reset filters").click();
  await expect(search).toHaveValue("");
  await expect(pagination).toContainText("1–6 of 24 invoices");
});

test("sorting and pagination work with keyboard row actions and restore focus", async ({ page }) => {
  await page.goto(invoices);
  await button(page, "Amount").click();
  const first = page.getByRole("row").nth(1);
  await expect(page.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("data-align", "end");
  await expect(first.locator('td[data-align="end"]')).toHaveText(/1,500.00/);
  await button(page, "Amount").click();
  await expect(first).toContainText("₱107,000.00");
  await button(page, "Issued").click();
  await expect(first).toContainText("INV-1025");
  await button(page, "Next page").click();
  await expect(first).toContainText("INV-1031");
  const actions = button(page, "Actions for INV-1031");
  await actions.focus();
  await page.keyboard.press("Enter");
  const details = page.getByRole("menuitem", { name: "View details" });
  await expect(details).toBeVisible();
  await page.keyboard.press("Home");
  await expect(details).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "INV-1031" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(actions).toBeFocused();
});

test.describe("on a narrow touch screen", () => {
  test.use({ viewport: { width: 320, height: 720 }, hasTouch: true, colorScheme: "dark" });
  test("navigation and long invoice data stay usable", async ({ page }) => {
    await page.goto(invoices);
    const id = button(page, "INV-1048");
    await expect(id).toBeEnabled();
    await id.focus();
    await expect(id).toBeFocused();
    expect((await id.boundingBox())?.x).toBeGreaterThanOrEqual(4);
    for (const name of ["Customers", "Reports", "Settings"]) {
      await button(page, name).tap();
      await expect(page.getByRole("dialog")).toBeVisible();
      await button(page, "Close").tap();
      await expect(page.getByRole("dialog")).toBeHidden();
    }
    await button(page, "New invoice").tap();
    const customer = "A".repeat(100);
    await page.getByLabel("Customer", { exact: true }).fill(customer);
    await page.getByLabel("Amount (₱)").fill("99999999.99");
    await button(page, "Create invoice").tap();
    await expect(page.getByText(customer, { exact: true })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
    await button(page, "Actions for INV-1049").tap();
    await page.getByRole("menuitem", { name: "View details" }).tap();
    await expect(page.getByRole("dialog")).toContainText("₱99,999,999.99");
    await button(page, "Close").tap();
    await button(page, "Actions for INV-1049").tap();
    await page.getByRole("menuitem", { name: "Mark as paid" }).tap();
    await expect(page.getByRole("status")).toContainText("₱99,999,999.99");
    await expect(button(page, "Undo")).toBeInViewport();
    await link(page, "Overview").tap();
    await expect(page.locator(".ledger-plot > div").first()).toHaveText("102M");
    await expect(page.locator(".ledger-payments dl")).toContainText("₱100,125,999.99");
    await link(page, "Invoices").tap();
    await expect(button(page, "INV-1049")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
      true,
    );
    await button(page, "Undo").tap();
    await expect(page.getByRole("row").filter({ hasText: customer })).toContainText("Pending");
  });
});

test("settling a filtered overdue invoice updates totals, keeps Undo reachable and restores focus", async ({
  page,
}) => {
  await page.goto(invoices);
  await select(page, "Status", "Overdue");
  const actions = button(page, "Actions for INV-1046");
  await actions.press("Enter");
  const pay = page.getByRole("menuitem", { name: "Mark as paid" });
  await pay.press("Enter");
  await expect(actions).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "No matching invoices" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "INV-1046 marked as paid" })).toContainText(
    "₱12,000.00",
  );
  const totals = page.getByRole("region", { name: "January 2027 totals" });
  await expect(totals).toContainText("₱138,000.00");
  await expect(totals).toContainText("₱72,500.00");
  await expect(totals).toContainText("Overdue₱0.00");
  await expect(button(page, "Undo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(actions).toBeFocused();
  await expect(totals).toContainText("₱126,000.00");
  await expect(totals).toContainText("₱84,500.00");
  await expect(totals).toContainText("Overdue₱12,000.00");
  await expect(page.getByRole("table")).toContainText("Overdue");
});

test("a payment survives reload and updates exports, charts, details, and the payment drilldown", async ({
  page,
}) => {
  await page.goto(invoices);
  const action = button(page, "Actions for INV-1046");
  await action.click();
  await page.getByRole("menuitem", { name: "Mark as paid" }).click();
  await expect(button(page, "Undo")).toBeVisible();
  await page.reload();
  const row = page.getByRole("row").filter({ hasText: "INV-1046" });
  await expect(row).toContainText("Paid");
  await action.click();
  await expect(page.getByRole("menuitem", { name: "Mark as paid" })).toHaveCount(0);
  const download = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "Download CSV" }).click();
  const file = await download;
  expect(await readFile(await file.path(), "utf8")).toContain(
    'INV-1046,"Makati Press",2027-01-24,2027-01-29,Paid,12000.00,2027-01-30',
  );
  await button(page, "INV-1046").click();
  await expect(page.getByRole("dialog")).toContainText("Paid onJan 30, 2027");
  await page.keyboard.press("Escape");
  await link(page, "Overview").click();
  await expect(page.getByRole("listitem").first()).toContainText("INV-1046");
  await expect(page.locator(".ledger-payments dl")).toContainText("₱138,000.00");
  await expect(page.locator(".ledger-breakdown dl")).toContainText("Paid13Pending6Overdue0");
  await link(page, "View all").click();
  await expect(page.getByRole("navigation", { name: "Pagination" })).toContainText("of 13 invoices");
  await expect(row).toContainText("Paid");
  await button(page, "Undo").click();
  await expect(row).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Invoices" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("navigation", { name: "Pagination" })).toContainText("of 12 invoices");
});

test("search clear and repeated sorts keep their keyboard targets", async ({ page }) => {
  await page.goto(invoices);
  const input = page.getByRole("searchbox");
  await input.fill("Makati");
  await expect(page.getByRole("row")).toHaveCount(3);
  await button(page, "Clear search").click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  const amount = button(page, "Amount");
  await amount.press("Space");
  await expect(page.getByRole("columnheader", { name: "Amount" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await page.keyboard.press("Space");
  await expect(page.locator("th[aria-sort]")).toHaveCount(1);
  await expect(page.getByRole("columnheader", { name: "Amount" })).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  await expect(amount).toBeFocused();
});

test("paying the last filtered row clamps pagination until Undo restores its page", async ({ page }) => {
  await page.goto(invoices);
  await button(page, "New invoice").click();
  await page.getByLabel("Customer", { exact: true }).fill("Forma");
  await page.getByRole("option", { name: "Forma Studio" }).click();
  await page.getByLabel("Amount (₱)").fill("1.01");
  await button(page, "Create invoice").click();
  await select(page, "Status", "Pending");
  await button(page, "Next page").click();
  const pagination = page.getByRole("navigation", { name: "Pagination" });
  await expect(pagination).toContainText("7–7 of 7 invoices");
  const action = button(page, "Actions for INV-1032");
  await action.click();
  await page.getByRole("menuitem", { name: "Mark as paid" }).click();
  await expect(pagination).toContainText("1–6 of 6 invoices");
  await expect(action).toHaveCount(0);
  await button(page, "Undo").click();
  await expect(pagination).toContainText("7–7 of 7 invoices");
  await expect(action).toBeFocused();
});

test("table guide exposes horizontal keyboard scrolling only when the table overflows", async ({
  page,
}) => {
  await openPreview(page, "table");
  const region = page.getByRole("region", { name: "Payment history" });
  const table = region.getByRole("table");
  await expect(table).toBeVisible();
  await expect(region).not.toHaveAttribute("tabindex", "0");
  await table.evaluate((element) => {
    element.style.minWidth = "200vw";
  });
  await expect(region).toHaveAttribute("tabindex", "0");
  await expect(region).toHaveAttribute("data-overflow-end", "");
  await expect(region).not.toHaveAttribute("data-overflow-start", "");
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(region).toHaveAttribute("data-overflow-start", "");
  await region.evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });
  await expect(region).not.toHaveAttribute("data-overflow-end", "");
  await table.evaluate((element) => {
    element.style.minWidth = "";
  });
  await expect(region).not.toHaveAttribute("tabindex", "0");
  await expect(region).not.toHaveAttribute("data-overflow-start", "");
  await region.getByRole("button", { name: "Paid" }).press("Enter");
  await expect(region.getByRole("columnheader", { name: "Paid" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await expect(region.getByRole("row").nth(1)).toContainText("Northline");
  await region.getByRole("button", { name: "Customer" }).press("Enter");
  await expect(region.locator("th[aria-sort]")).toHaveText(/Customer/);
  await expect(region.getByRole("row").nth(1)).toContainText("Atlas");
});

test("unavailable session storage keeps payments and Undo usable while navigating", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Storage unavailable", "SecurityError");
      },
    });
  });
  await page.goto(invoices);
  await button(page, "Actions for INV-1047").click();
  await page.getByRole("menuitem", { name: "Mark as paid" }).click();
  await expect(page.getByText(/Storage is unavailable/)).toBeVisible();
  await link(page, "Overview").click();
  await expect(page.getByRole("listitem").first()).toContainText("INV-1047");
  await button(page, "Undo").click();
  await expect(page.getByRole("listitem").first()).toContainText("INV-1048");
  await page.reload();
  await expect(button(page, "Undo")).toHaveCount(0);
});
