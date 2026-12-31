import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openPreview } from "./preview";

test("the Accordion guide keeps drafts and skips closing controls at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await openPreview(page, "accordion");
  const preview = page.locator(".guide-preview");
  const book = preview.getByRole("button", { name: "Book details" });
  const notes = preview.getByRole("button", { name: "Reading notes" });
  const title = preview.getByRole("textbox", { name: "Book title" });
  await expect(preview.getByRole("heading", { level: 3 })).toHaveCount(2);
  await title.fill("A Room of One’s Own");
  await title.press("Shift+Tab");
  await expect(book).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  await expect(notes).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(preview.getByRole("region", { name: "Reading notes" })).toBeVisible();
  await expect(title).toBeHidden();
  await book.press("Enter");
  await expect(notes).toHaveAttribute("aria-expanded", "false");
  await expect(title).toHaveValue("A Room of One’s Own");

  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await expect(book.locator("svg")).toHaveCSS("transition-duration", "0s");
  await expect(preview.getByRole("region", { name: "Book details" })).toHaveCSS(
    "transition-duration",
    "0s",
  );
  expect(await preview.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page }).include(".guide-preview").analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
  await page.getByRole("button", { name: "Reset example" }).click();
  await expect(title).toHaveValue("The Creative Act");
});
