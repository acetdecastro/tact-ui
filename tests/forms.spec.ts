import { expect, test } from "@playwright/test";

test("free entry keeps new text and accepts matching suggestions from the keyboard", async ({
  page,
}) => {
  await page.goto("/components/autocomplete");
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

test("a searchable selection keeps the last choice after an unmatched query", async ({ page }) => {
  await page.goto("/components/combobox");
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
  await page.goto("/components/combobox");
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
  await page.goto("/components/select");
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
  await page.goto("/components/text-input");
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
  await page.goto("/components/tabs");
  await page.getByRole("tab", { name: "Reading", exact: true }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Up next", selected: true })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Up next" })).toHaveText(/Just Kids/);
  await expect(page.locator(".tact-tab-indicator")).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
});
