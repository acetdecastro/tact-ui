import { test, expect, type Page } from "@playwright/test";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function panel(page: Page) {
  await button(page, "Settings").click();
  await button(page, "Demo controls").click();
}
async function choose(page: Page, name: string, value: string) {
  await page.getByRole("combobox", { name, exact: true }).click();
  await page.getByRole("option", { name: value, exact: true }).click();
}
async function invoice(page: Page) {
  await button(page, "New invoice").click();
  const dialog = page.getByRole("dialog", { name: "New invoice" });
  await dialog.getByLabel("Customer").fill("Maple Studio");
  await dialog.getByLabel("Amount (₱)").fill("25");
}
for (const outcome of ["Warning", "Error", "Offline mode"]) {
  test(`Ledger retains the draft and saves once after ${outcome}`, async ({ page }) => {
    await page.goto("/examples/invoices");
    await panel(page);
    if (outcome === "Offline mode") await page.getByRole("switch", { name: outcome }).click();
    else {
      if (outcome === "Error") await choose(page, "Response behavior", "Slow");
      await choose(page, "Next action", outcome);
    }
    await page.keyboard.press("Escape");
    await expect(
      page.locator(".tact-notice").filter({ hasText: "Reset demo controls" }),
    ).toHaveAttribute("data-tone", outcome === "Offline mode" ? "warning" : "information");
    await invoice(page);
    await page.keyboard.press("Escape");
    await expect(button(page, "Keep editing")).toBeFocused();
    await button(page, "Keep editing").click();
    await button(page, "Create invoice").click();
    await expect(page.getByLabel("Amount (₱)", { exact: true })).toHaveValue("25");
    await button(
      page,
      outcome === "Warning" ? "Continue" : outcome === "Error" ? "Retry" : "Reconnect and retry",
    ).click();
    await expect(page.getByRole("row").filter({ hasText: "Maple Studio" })).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Pagination" })).toContainText("25 invoices");
  });
}
test("temporary invoices survive reload in isolation and restore leaves originals intact", async ({
  page,
}) => {
  await page.goto("/examples/invoices");
  await panel(page);
  await page.getByRole("switch", { name: "Empty data" }).click();
  await page.keyboard.press("Escape");
  await invoice(page);
  await button(page, "Create invoice").click();
  await expect(page.getByRole("table")).toContainText("Maple Studio");
  await page.reload();
  await expect(page.getByRole("table")).toContainText("Maple Studio");
  await button(page, "Restore data").click();
  await button(page, "Restore").click();
  await expect(page.getByRole("table")).not.toContainText("Maple Studio");
  await expect(page.getByRole("navigation", { name: "Pagination" })).toContainText("24 invoices");
});
test("desktop column sizes are keyboard accessible and survive reload", async ({ page }) => {
  await page.goto("/examples/invoices");
  await button(page, "Columns").click();
  const slider = page.getByRole("slider", { name: "Resize Amount" });
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("16");
  await page.reload();
  await button(page, "Columns").click();
  await expect(slider).toHaveValue("16");
  const issued = page.getByRole("checkbox", { name: "Issued" });
  const issueWidth = page.getByRole("slider", { name: "Resize Issued" });
  await issueWidth.press("ArrowRight");
  await issued.click();
  await expect(issueWidth).toHaveCount(0);
  await issued.click();
  await expect(issueWidth).toHaveValue("16");
  await page.goto("/examples/relay?view=tasks");
  await button(page, "Sign in").click();
  const taskTable = page.getByRole("table", { name: "Tasks" });
  await expect(taskTable).toHaveAttribute("data-sticky-header", "true");
  await expect(taskTable.locator("th").first()).toHaveCSS("position", "sticky");
  await button(page, "Columns").click();
  const size = page.getByRole("slider", { name: "Resize Task" });
  await size.press("ArrowRight");
  await page.goto("/examples/invoices");
  await button(page, "Columns").click();
  await expect(slider).toHaveValue("16");
  await button(page, "Reset widths").click();
  await expect(slider).toHaveValue("15");
  await page.goto("/examples/relay?view=tasks");
  await button(page, "Columns").click();
  await expect(size).toHaveValue("44");
});
test("Relay rolls back a delayed task error before retry and Undo", async ({ page }) => {
  await page.goto("/examples/relay?view=tasks");
  await button(page, "Sign in").click();
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("menuitem", { name: "Display settings" }).click();
  await button(page, "Demo controls").click();
  await choose(page, "Response behavior", "Slow");
  await choose(page, "Next action", "Error");
  await page.keyboard.press("Escape");
  const task = page.getByRole("checkbox", { name: /Approve final copy/ });
  await task.click();
  await expect(task).toBeChecked();
  await expect(button(page, "Retry")).toBeVisible();
  await expect(task).not.toBeChecked();
  await button(page, "Retry").click();
  await button(page, "Undo").click();
  await expect(task).not.toBeChecked();
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(button(page, "Sign in")).toBeVisible();
  await expect(page.getByText(/Delay 500 ms/)).toHaveCount(0);
});

test("canceling a warning leaves the draft, and reset clears persistent failure", async ({ page }) => {
  await page.goto("/examples/invoices");
  await panel(page);
  await choose(page, "Next action", "Warning");
  await page.keyboard.press("Escape");
  await invoice(page);
  await button(page, "Create invoice").click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByLabel("Customer", { exact: true })).toHaveValue("Maple Studio");
  await button(page, "Create invoice").click();
  await expect(page.getByRole("table")).toContainText("Maple Studio");
  await panel(page);
  await choose(page, "Response behavior", "Fail");
  await page.keyboard.press("Escape");
  await page.getByRole("main").getByRole("button", { name: "Reset demo controls" }).click();
  await expect(button(page, "Reset demo controls")).toHaveCount(0);
});
for (const timezoneId of ["America/Los_Angeles", "Asia/Manila"]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });
    test("Folio migrates once and keeps the leap day across local midnight", async ({ page }) => {
      const midnight = Date.parse(
        timezoneId === "Asia/Manila" ? "2028-03-01T00:00:00+08:00" : "2028-03-01T00:00:00-08:00",
      );
      await page.clock.install({ time: new Date(midnight - 60000) });
      await page.addInitScript(() => {
        const key = "tact-folio-reading-v1";
        if (!localStorage.getItem(key))
          localStorage.setItem(
            key,
            JSON.stringify({
              goal: 30,
              sessions: [
                { id: 1, title: "Folio demo", author: "A", minutes: 12, time: "8:00 AM", day: "Today" },
              ],
            }),
          );
      });
      await page.goto("/examples/reader");
      await expect(page.locator("h1")).toHaveText("12 min");
      // The midnight effect migrates relative dates before arming its timer.
      await expect
        .poll(() => page.evaluate(() => {
          const raw = localStorage.getItem("tact-folio-reading-v1");
          return raw && JSON.parse(raw).sessions[0].day;
        }))
        .toBe("2028-02-29");
      await page.clock.fastForward(61000);
      await expect(page.locator("h1")).toHaveText("0 min");
      await page.reload();
      await expect(page.locator("h1")).toHaveText("0 min");
      await button(page, "History").click();
      await expect(page.locator(".session-time")).toContainText("Yesterday");
      await button(page, "Filters").click();
      await page.getByLabel("Start date", { exact: true }).fill("2028-02-29");
      await page.getByLabel("End date", { exact: true }).fill("2028-02-29");
      await page.keyboard.press("Escape");
      await expect(page.locator(".reader-list li")).toHaveCount(1);
      await button(page, "Clear all").click();
      await expect(page.getByRole("group", { name: "Active filters" })).toHaveCount(0);
    });
  });
}
