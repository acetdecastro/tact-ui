import { expect, test } from "@playwright/test";
import { openGuide, openPreview } from "./preview";

test("search explains keyboard controls and finds KbdGroup on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openGuide(page, "/");
  await page.getByRole("button", { name: "Search documentation" }).click();
  const input = page.getByRole("combobox", { name: "Search documentation" });
  await expect(input).toHaveAccessibleDescription(/arrows to move, Enter to select and Escape to close/);
  const shortcuts = page.locator(".guide-shortcuts");
  await expect(shortcuts.locator('[data-slot="kbd"]')).toHaveCount(4);
  await expect(shortcuts.getByText("Esc")).toBeInViewport();
  await input.fill("keyboard shortcut");
  await expect(page.locator(".guide-result[data-highlighted] span")).toHaveText("Kbd");
  await input.fill("KbdGroup");
  await expect(page.locator(".guide-result[data-highlighted] span")).toHaveText("Kbd");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/components\/kbd$/);
});

test("the Kbd example keeps Enter for newlines and offers the same action by button", async ({
  page,
}) => {
  await openPreview(page, "kbd");
  const preview = page.locator(".guide-preview");
  const note = preview.getByRole("textbox", { name: "Reading note" });
  const count = preview.getByRole("button", { name: "Count words", exact: true });
  const result = preview.getByRole("status");
  await expect(count).toHaveAttribute("aria-keyshortcuts", "Control+Enter Meta+Enter");
  await note.fill("One");
  await note.press("Enter");
  await expect(note).toHaveValue("One\n");
  await note.press("Control+Enter");
  await expect(result).toHaveText("1 word");
  await expect(note).toBeFocused();
  await note.fill("Two words");
  await expect(result).toBeEmpty();
  await note.press("Meta+Enter");
  await expect(result).toHaveText("2 words");
  await note.clear();
  await count.click();
  await expect(result).toHaveText("0 words");
});
