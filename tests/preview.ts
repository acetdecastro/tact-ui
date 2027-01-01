import { expect, type Page } from "@playwright/test";

export async function openPreview(page: Page, slug: string) {
  await page.goto(`/components/${slug}`);
  await page.locator('.guide-preview[data-ready="true"]').waitFor();
}

// Only the clicked snippet's status confirms that its asynchronous write finished.
export async function copyCode(page: Page, name: string) {
  const copy = page.getByRole("button", { name, exact: true });
  const block = page.locator(".guide-code").filter({ has: copy });
  await copy.click();
  await expect(block.getByRole("status")).toHaveText("Copied");
  return page.evaluate(() => navigator.clipboard.readText());
}
