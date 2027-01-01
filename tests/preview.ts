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

export async function pauseClock(page: Page) {
  const start = new Date("2027-01-04T12:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 10000));
}
