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

export async function openGuide(page: Page, path: string) {
  await page.goto(path);
  await waitForSearch(page);
}

export async function waitForSearch(page: Page) {
  // Search registers its shortcuts in the effect that attaches the keyboard listener.
  await expect(page.getByRole("button", { name: "Search documentation" })).toHaveAttribute(
    "aria-keyshortcuts",
    /Control\+K/,
  );
}

// Install before navigation, but keep timers and animation frames running through
// hydration. pauseAt jumps instantly and requires a target ahead of the live clock.
export async function pauseClock(page: Page) {
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 10000)));
}
