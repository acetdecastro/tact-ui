import { expect, test } from "@playwright/test";
import { openGuide, pauseClock } from "./preview";

test.use({ viewport: { width: 320, height: 720 } });

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await openGuide(page, "/docs/iconography");
  await pauseClock(page);
  // Keep denied access and the successful retry local to this page.
  await page.evaluate(() => {
    let denied = true;
    let clipboard = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text: string) {
          if (denied) {
            denied = false;
            throw new DOMException("Clipboard unavailable", "NotAllowedError");
          }
          clipboard = text;
        },
        async readText() {
          return clipboard;
        },
      },
    });
  });
});

test("a denied icon import stays selectable until a successful retry", async ({ page }) => {
  const entry = page.locator("#BellIcon");
  const copy = entry.getByRole("button", { name: "Copy BellIcon import" });
  const status = entry.getByRole("status");
  const source = 'import { BellIcon } from "@tact-ui/react";';
  await copy.press("Enter");
  await expect(status).toContainText("Clipboard unavailable");
  await page.clock.fastForward(5000);
  await expect(status.locator("code")).toHaveText(source);
  await expect(status.locator("code")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(copy).toBeFocused();
  await copy.press("Enter");
  await expect(status).toHaveText("BellIcon copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  await page.clock.fastForward(5000);
  await expect(status).toBeEmpty();
});

test("manual copy instructions leave the snippet readable and reset when it changes", async ({
  page,
}) => {
  const snippet = page.locator(".guide-code").filter({ hasText: "function Locks()" });
  const status = snippet.getByRole("status");
  await snippet.getByRole("button", { name: "Copy code" }).click();
  await expect(status).toContainText("copy it manually");
  await page.clock.fastForward(5000);
  await expect(status).toBeVisible();
  const message = await status.boundingBox();
  const source = await snippet.locator("pre").boundingBox();
  if (!message || !source) throw new Error("Missing recovery message or source");
  expect(message.y + message.height).toBeLessThanOrEqual(source.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await page.clock.resume();
  for (const size of ["48", "32"]) {
    await page.getByRole("combobox", { name: /Size/ }).click();
    await page.getByRole("option", { name: size, exact: true }).click();
    await expect(snippet).toContainText(`size={${size}}`);
    await expect(status).toBeEmpty();
  }
});
