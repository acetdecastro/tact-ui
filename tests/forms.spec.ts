import { expect, test } from "@playwright/test";
import { openPreview } from "./preview";

test("free entry keeps new text and accepts matching suggestions from the keyboard", async ({
  page,
}) => {
  await openPreview(page, "autocomplete");
  const input = page.getByRole("combobox", { name: "Book title" });
  await input.fill("The");
  await expect(page.getByRole("option")).toHaveCount(2);
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveValue("The Creative Act");
  await input.fill("A new title");
  await input.press("Tab");
  await expect(input).toHaveValue("A new title");
});

test("Combobox uses one focus ring and aligns group headings with options", async ({ page }) => {
  await openPreview(page, "combobox");
  const input = page.getByRole("combobox", { name: "Customer" });
  await input.click();
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS("outline-style", "none");
  await expect(page.locator(".guide-preview .tact-input-wrap")).toHaveCSS("outline-style", "solid");
  await expect(input).toHaveCSS("padding-inline-start", "16px");
  await expect(page.getByRole("option")).toHaveCount(5);
  const offsets = await page.locator(".tact-suggestions").evaluate((popup) => {
    const left = popup.getBoundingClientRect().left;
    return Array.from(popup.querySelectorAll(".tact-option-heading, [role=option]"), (row) =>
      row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft) - left,
    );
  });
  expect(offsets).toHaveLength(7);
  expect(offsets[0]).toBeGreaterThanOrEqual(16);
  expect(new Set(offsets).size).toBe(1);
});

test("a searchable selection keeps the last choice after an unmatched query", async ({ page }) => {
  await openPreview(page, "combobox");
  const input = page.getByRole("combobox", { name: "Customer" });
  await page.getByRole("button", { name: "Show options" }).click();
  await expect(page.getByRole("option")).toHaveCount(5);
  await input.fill("Isl");
  await page.getByRole("option", { name: "Isla Coffee" }).click();
  await expect(input).toHaveAccessibleDescription("Invoices for Isla Coffee");
  await input.fill("None");
  await expect(page.getByText("No matches. Try another search.", { exact: true })).toBeVisible();
  await input.press("Escape");
  await expect(input).toHaveValue("Isla Coffee");
});

test("Combobox filters labels, describes duplicate choices and disables archived items", async ({
  page,
}) => {
  await openPreview(page, "combobox");
  const input = page.getByRole("combobox", { name: "Customer" });
  await input.fill("c-24");
  await expect(page.getByText("No matches. Try another search.", { exact: true })).toBeVisible();
  await input.fill("Makati");
  const archived = page.getByRole("option", { name: "Makati Press", exact: true });
  await expect(archived).toHaveAccessibleDescription("Archived");
  await expect(archived).toBeDisabled();
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveAccessibleDescription("Choose an existing customer.");
  await input.fill("forma");
  const offices = page.getByRole("option", { name: "Forma Studio", exact: true });
  await expect(offices).toHaveCount(2);
  await expect(offices.last()).toHaveAccessibleDescription("Cebu office");
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveValue("Forma Studio");
  await expect(input).toHaveAccessibleDescription("Invoices for Forma Studio · Cebu office");
  await page.getByRole("button", { name: "Show options" }).click();
  await expect(offices.last()).toHaveAttribute("aria-selected", "true");
  await expect(offices.first()).toHaveAttribute("aria-selected", "false");
});

test("grouped options have distinct labels and descriptions", async ({ page }) => {
  await openPreview(page, "select");
  const trigger = page.getByRole("combobox", { name: "Daily goal" });
  await trigger.click();
  const group = page.getByRole("group", { name: "Every day" });
  const option = group.getByRole("option", { name: "15 minutes", exact: true });
  await expect(option).toHaveAccessibleDescription("A short break");
  await expect(page.getByRole("option", { name: "Custom goal" })).toBeDisabled();
  await option.click();
  await expect(trigger).toHaveText("15 minutes");
  await expect(trigger).toBeFocused();
});

test("a decorated search clears without submitting or losing focus", async ({ page }) => {
  await openPreview(page, "text-input");
  const input = page.getByRole("searchbox", { name: "Search books" });
  const clear = page.getByRole("button", { name: "Clear book search" });
  await expect(clear).toBeHidden();
  await input.fill("xxx");
  await expect(page.getByText("No books found", { exact: true })).toBeVisible();
  await clear.click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  await expect(clear).toBeHidden();
  await expect(page.getByText("Norwegian Wood · The Creative Act", { exact: true })).toBeVisible();
});

test("tabs activate the next panel on focus and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPreview(page, "tabs");
  await page.getByRole("tab", { name: "Reading", exact: true }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Up next", selected: true })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Up next" })).toHaveText(/Just Kids/);
  await expect(page.locator(".tact-tab-indicator")).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
});

test("Clear date removes a prefilled date and leaves no selection on reopen", async ({ page }) => {
  await openPreview(page, "date-field");
  const field = page.getByLabel("Due date");
  const trigger = page.locator(".guide-preview").getByRole("button", { name: "Choose date" });
  const picker = page.getByRole("dialog", { name: "Choose date" });
  await expect(field).toHaveValue("2027-05-20");
  await trigger.press("Enter");
  await expect(picker.locator("td button:focus")).toHaveText("20");
  await picker.getByRole("button", { name: "Clear date" }).press("Enter");
  await expect(field).toHaveValue("");
  await expect(page.locator(".guide-preview output")).toHaveText("No deadline");
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(picker).toBeVisible();
  await expect(picker.locator('td[aria-selected="true"]')).toHaveCount(0);
});

for (const timezoneId of ["America/Los_Angeles", "Asia/Manila"]) {
  test(`DateField keeps a calendar day through keyboard selection in ${timezoneId}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ timezoneId, viewport: { width: 320, height: 720 } });
    try {
      await openPreview(page, "date-field");
      const field = page.getByLabel("Due date");
      const trigger = page.locator(".guide-preview").getByRole("button", { name: "Choose date" });
      const picker = page.getByRole("dialog", { name: "Choose date" });
      const output = page.locator(".guide-preview output");
      // Open the interactive guide before filling its server-rendered controlled input.
      await trigger.press("Enter");
      await expect(picker.locator("td button:focus")).toHaveText("20");
      await page.keyboard.press("Escape");
      await expect(picker).toBeHidden();
      await expect(trigger).toBeFocused();
      await field.fill("2028-02-28");
      await expect(output).toHaveText("2028-02-28");
      await trigger.press("Enter");
      await expect(picker.locator("td button:focus")).toHaveText("28");
      await expect(picker.locator("td button:focus")).toHaveAttribute("aria-label", /28 February 2028/);
      await page.keyboard.press("ArrowRight");
      await expect(picker.locator("td button:focus")).toHaveText("29");
      await page.keyboard.press("Enter");
      await expect(field).toHaveValue("2028-02-29");
      await expect(picker).toBeHidden();
      await expect(output).toHaveText("2028-02-29");
      await expect(trigger).toBeFocused();
      await trigger.click();
      await picker.getByRole("button", { name: "Clear date" }).click();
      await expect(field).toHaveValue("");
      await expect(output).toHaveText("No deadline");
    } finally {
      await page.close();
    }
  });
}

test("Ledger limits the calendar to dates from issue and Escape leaves the invoice open", async ({
  page,
}) => {
  await page.goto("/examples/invoices");
  await page.getByRole("button", { name: "New invoice" }).click();
  const field = page
    .getByRole("dialog", { name: "New invoice" })
    .getByLabel("Due date", { exact: true });
  await page.getByRole("button", { name: "Choose date" }).click();
  const panel = page.getByRole("dialog", { name: "Choose date" });
  await panel.locator(".rdp-button_previous").click();
  await expect(panel.getByText("29", { exact: true })).toBeDisabled();
  await panel.getByText("30", { exact: true }).click();
  await expect(field).toHaveValue("2027-01-30");
  await expect(page.getByRole("button", { name: "Choose date" })).toBeFocused();
  await page.getByRole("button", { name: "Choose date" }).click();
  await expect(panel.locator("td button:focus")).toHaveText("30");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(field).toBeVisible();
});
