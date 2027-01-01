import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { openPreview } from "./preview";

const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const box = (p: Page, name: string) => p.getByRole("checkbox", { name, exact: true });
const bar = (p: Page) => p.getByRole("group", { name: "Selection actions" });

test("export includes selected page records only, selection resets across pages", async ({ page }) => {
  await page.goto("/examples/invoices");
  await button(page, "Select invoices").click();
  await box(page, "Select INV-1048").press("Space");
  const all = box(page, "Select all visible invoices");
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await expect(all.locator("svg.kubai-icon-minus")).toHaveAttribute("aria-hidden", "true");
  await expect(
    page.locator(".tact-table-sort-hint.kubai-icon-chevrons-up-down").first(),
  ).toHaveAttribute("width", "16");
  await all.click();
  await expect(bar(page)).toContainText("6 selected");
  await button(page, "Next page").click();
  await expect(bar(page)).toBeHidden();
  await all.click();
  await expect(bar(page)).toContainText("6 selected");
  const file = page.waitForEvent("download");
  await button(page, "Export selected").click();
  const csv = await readFile(await (await file).path(), "utf8");
  expect(csv.split("\r\n")).toHaveLength(7);
  expect(csv).not.toContain("INV-1048");
  await expect(button(page, "Select invoices")).toBeFocused();
});

test("hide the active invoice date and restore columns", async ({ page }) => {
  await page.goto("/examples/invoices");
  await button(page, "Columns").click();
  await box(page, "Issued").click();
  await expect(page.getByRole("columnheader", { name: "Issued" })).toHaveCount(0);
  await expect(page.locator("th[aria-sort]")).toContainText("Amount");
  await button(page, "Show all").click();
  await page.keyboard.press("Escape");
  await expect(button(page, "Issued")).toBeVisible();
});

test("Relay keeps selection separate from completion and undoes each batch together", async ({
  page,
}) => {
  await page.goto("/examples/relay?view=tasks");
  await button(page, "Sign in").click();
  const names = ["Approve final copy", "Check print proof"];
  async function select() {
    await button(page, "Select tasks").click();
    for (const name of names) await box(page, `Select ${name}`).click();
    await expect(bar(page)).toContainText("2 selected");
  }
  await select();
  await button(page, "Assign").click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(button(page, "Assign")).toBeFocused();
  await expect(bar(page)).toBeVisible();
  await button(page, "Assign").click();
  await page.getByRole("menuitem", { name: "Theo Tan" }).click();
  for (const name of names)
    await expect(page.getByRole("row").filter({ hasText: name })).toContainText("Theo Tan");
  await button(page, "Undo").click();
  for (const name of names)
    await expect(page.getByRole("row").filter({ hasText: name })).not.toContainText("Theo Tan");
  await select();
  await button(page, "Status").click();
  await page.getByRole("menuitem", { name: "Done" }).click();
  for (const name of names) await expect(box(page, `Reopen ${name}`)).toBeChecked();
  await button(page, "Undo").click();
  for (const name of names) await expect(box(page, `Complete ${name}`)).not.toBeChecked();
  await select();
  await page.keyboard.press("Escape");
  await expect(button(page, "Select tasks")).toBeFocused();
});

test("Folio removes just the selected sessions with a single Undo on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/examples/reader");
  await button(page, "History").click();
  await button(page, "Select sessions").click();
  await box(page, "Select all visible sessions").click();
  await box(page, "Select Norwegian Wood session").click();
  await expect(bar(page)).toContainText("2 selected");
  await button(page, "Remove selected").click();
  await expect(page.locator(".history li")).toHaveCount(1);
  await button(page, "Undo").click();
  await expect(page.locator(".history li")).toHaveCount(3);
});

test("ActionBar guide announces selection and returns focus on clear", async ({ page }) => {
  await openPreview(page, "action-bar");
  const first = page.getByRole("checkbox").first();
  await first.press("Space");
  await button(page, "Show total").click();
  await expect(page.getByText("Total ₱48,000")).toBeVisible();
  await button(page, "Clear selection").click();
  await expect(bar(page)).toBeHidden();
  await expect(first).toBeFocused();
});
