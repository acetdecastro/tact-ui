import type { Page } from "@playwright/test";

export async function openPreview(page: Page, slug: string) {
  await page.goto(`/components/${slug}`);
  await page.locator('.guide-preview[data-ready="true"]').waitFor();
}
