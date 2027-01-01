import { expect, test } from "@playwright/test";
import { openPreview } from "./preview";

// Keep a real page gutter when measuring the drawer against the viewport edge.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test("popover keeps filters in scope and lets the next control respond on first press", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPreview(page, "popover");
  const preview = page.locator(".guide-preview");
  const trigger = preview.getByRole("button", { name: "Filters" });
  const compact = page.getByRole("button", { name: "Compact", exact: true });
  await compact.click();
  await trigger.press("Enter");
  const panel = preview.getByRole("dialog", { name: "Task filters" });
  const toggle = panel.getByRole("switch", { name: "Show completed tasks" });
  const done = panel.getByRole("button", { name: "Done" });
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(panel).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
  await expect(done).toHaveCSS("min-height", "36px");
  await expect(toggle).toBeFocused();
  await toggle.press("Space");
  await expect(preview.getByRole("status")).toHaveText("5 tasks");
  await done.click();
  await expect(trigger).toBeFocused();
  await trigger.press("Space");
  await expect(toggle).toBeChecked();
  await compact.click();
  await expect(panel).toBeHidden();
  await expect(compact).toHaveAttribute("aria-pressed", "false");
  await expect(compact).toBeFocused();
});

test("dialog footer cancels changes, submits the associated form and returns focus", async ({
  page,
}) => {
  await openPreview(page, "dialog");
  const trigger = page.getByRole("button", { name: "Rename" });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "Rename list" });
  const input = panel.getByRole("textbox", { name: "List name" });
  await expect(input).toBeFocused();
  await input.fill("   ");
  await expect(panel.getByRole("button", { name: "Save name" })).toBeDisabled();
  const cancel = panel.getByRole("button", { name: "Cancel" });
  await expect(cancel).toHaveCSS("border-color", "rgba(0, 0, 0, 0)");
  await cancel.click();
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(input).toHaveValue("Reading list");
  await input.fill("Reference");
  await panel.getByRole("button", { name: "Save name" }).click();
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("status").filter({ hasText: "Reference" })).toHaveCount(1);
});

test("alert requires a decision and Escape never resets the goal", async ({ page }) => {
  await openPreview(page, "alert-dialog");
  const trigger = page.getByRole("button", { name: "Reset daily goal", exact: true });
  await trigger.click();
  const alert = page.getByRole("alertdialog", { name: "Reset reading goal?" });
  const cancel = alert.getByRole("button", { name: "Cancel" });
  await expect(cancel).toBeFocused();
  await expect(cancel).toHaveCSS("border-color", "rgba(0, 0, 0, 0)");
  await page.mouse.click(6, 8);
  await expect(alert).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByText("Daily goal · 45 min", { exact: true })).toBeVisible();
  await trigger.press("Enter");
  await alert.getByRole("button", { name: "Reset goal" }).click();
  await expect(trigger).toBeFocused();
  await expect(page.getByText("Daily goal · 30 min", { exact: true })).toBeVisible();
});

test("a compact drawer is flush with the window and reachable without a swipe", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await openPreview(page, "drawer");
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  const opener = page.getByRole("button", { name: "Open library" });
  await opener.click();
  const drawer = page.getByRole("dialog", { name: "Your library" });
  const done = drawer.getByRole("button", { name: "Done" });
  await expect(done).toHaveCSS("min-height", "36px");
  await expect(drawer).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
  const bounds = await drawer.evaluate((panel) => {
    const { y, right, height } = panel.getBoundingClientRect();
    return { y, right, height, overflow: panel.scrollWidth - panel.clientWidth };
  });
  expect(bounds).toEqual({ y: 0, right: 320, height: 720, overflow: 0 });
  await done.click();
  await expect(opener).toBeFocused();
  await opener.press("Enter");
  await expect(drawer.and(page.locator(":focus-within"))).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("menu exposes a named group, native link and reversible keyboard command", async ({ page }) => {
  await openPreview(page, "menu");
  const trigger = page.getByRole("button", { name: "Book actions" });
  await trigger.press("Enter");
  const menu = page.getByRole("menu");
  const group = menu.getByRole("group", { name: "The Creative Act" });
  const reader = group.getByRole("menuitem", { name: "Open reader" });
  await expect(reader).toHaveAttribute("href", "/examples/reader");
  await expect(group.getByRole("menuitem", { name: "Restore" })).toBeDisabled();
  await expect(menu.getByRole("separator")).toBeVisible();
  // Base UI queues initial focus after mounting the menu items.
  await expect(reader).toBeFocused();
  await page.keyboard.press("End");
  const archive = menu.getByRole("menuitem", { name: "Archive" });
  await expect(archive).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(page.getByText("Archived", { exact: true })).toBeVisible();
  await trigger.click();
  await expect(archive).toBeDisabled();
  await group.getByRole("menuitem", { name: "Restore" }).click();
  await expect(page.getByText("In library", { exact: true })).toBeVisible();
});

test("neighboring tooltips share a provider and follow keyboard focus", async ({ page }) => {
  await openPreview(page, "tooltip");
  const first = page.getByRole("button", { name: "Add 5 minutes" });
  const second = page.getByRole("button", { name: "Reset minutes" });
  const reset = page.getByRole("button", { name: "Reset example" });
  // Start outside the provider and enter the first trigger with the pointer.
  await reset.hover();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await first.hover();
  await expect(first).toHaveAccessibleDescription("Log time for today");
  await second.hover();
  await expect(second).toHaveAccessibleDescription("Return to zero");
  await reset.hover();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await reset.press("Tab");
  await expect(first).toBeFocused();
  await expect(first).toHaveAccessibleDescription("Log time for today");
  await page.keyboard.press("Tab");
  await expect(second).toBeFocused();
  await expect(second).toHaveAccessibleDescription("Return to zero");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expect(second).toBeFocused();
});

test("notice keeps Undo and dismiss together on a phone and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openPreview(page, "notice");
  const log = page.getByRole("button", { name: "Log 5 min" });
  await log.click();
  const status = page.getByRole("status").filter({ hasText: "5 min logged" });
  await expect(status.locator(".tact-notice")).toHaveAttribute("data-tone", "success");
  const undo = status.getByRole("button", { name: "Undo" });
  const dismiss = status.getByRole("button", { name: "Dismiss" });
  await expect(undo).toBeVisible();
  expect((await undo.boundingBox())?.y).toBe((await dismiss.boundingBox())?.y);
  await undo.click();
  await expect(log).toBeFocused();
  await expect(page.getByText("10 min today", { exact: true })).toBeVisible();
  await log.click();
  await dismiss.click();
  await expect(log).toBeFocused();
  await expect(page.getByText("15 min today", { exact: true })).toBeVisible();
});

test("notification is polite, dismissible and never steals focus on arrival", async ({ page }) => {
  await openPreview(page, "toast");
  const show = page.getByRole("button", { name: "Preview notification" });
  const region = page.getByRole("region", { name: "Notifications" });
  await show.click();
  await expect(region).toHaveAttribute("aria-live", "polite");
  await show.click();
  await expect(show).toBeFocused();
  const notification = region.getByRole("dialog", { name: "Library synced" });
  await expect(notification).toHaveCount(1);
  await expect(notification).toHaveAttribute("data-tone", "success");
  await notification.getByText("Library synced").dblclick({ position: { x: 12, y: 10 } });
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("");
  await notification.getByRole("button", { name: "Details" }).click();
  await expect(notification).toBeHidden();
  const details = page.locator(".guide-preview output");
  await expect(details).toBeVisible();
  await expect(details).toHaveText("Synced 3 books and 12 reading sessions.");
  await show.click();
  await page.getByRole("button", { name: "Preview failed sync" }).click();
  const failed = region.getByRole("dialog");
  await expect(failed).toHaveCount(1);
  await expect(failed).toHaveAccessibleName("Sync failed. Retrying soon.");
  await expect(failed).toHaveAttribute("data-tone", "error");
  await expect(region).toHaveAttribute("aria-live", "polite");
  await expect(failed.getByRole("button", { name: "Details" })).toHaveCount(0);
  await failed.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(failed).toBeHidden();
});

test("toasts overlap at rest and stay open across gaps, keyboard focus and dismissal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await openPreview(page, "toast");
  const preview = page.getByRole("button", { name: "Preview stack" });
  const region = page.getByRole("region", { name: "Notifications" });
  const messages = region.getByRole("dialog");
  const layout = () =>
    messages.evaluateAll((items) =>
      items.map((item) => {
        const { top, bottom, width } = item.getBoundingClientRect();
        return { top, bottom, width };
      }),
    );
  const oldest = messages.last().locator(".tact-toast-content");
  await preview.click();
  await expect(messages).toHaveCount(3);
  await expect(messages.last()).toHaveAttribute("data-tone", "warning");
  await expect(messages.nth(1)).toHaveAttribute("data-tone", "information");
  await expect(oldest).toHaveCSS("opacity", "0");
  await expect(messages.first()).toHaveAccessibleName("Library synced");
  await region.evaluate((el) =>
    // Wait for stacking transitions, without waiting out the five-second countdown.
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished),
    ),
  );
  const [front, middle, back] = await layout();
  expect(back.top).toBeLessThan(middle.top);
  expect(middle.top).toBeLessThan(front.top);
  expect(back.bottom).toBeGreaterThan(front.top);
  expect(back.width).toBeLessThan(middle.width);
  expect(middle.width).toBeLessThan(front.width);

  await messages.first().hover();
  await expect(oldest).toHaveCSS("opacity", "1");
  await expect.poll(async () => (await layout())[2].width).toBe(front.width);
  const [current, second, third] = await layout();
  expect(current).toEqual(front);
  expect(third.bottom).toBeLessThan(second.top);
  expect(second.bottom).toBeLessThan(front.top);
  await page.mouse.move(190, (front.top + second.bottom) / 2);
  await expect(region).toHaveAttribute("data-expanded", "");
  await messages.last().hover();
  await page.mouse.move(0, 0);
  await expect(oldest).toHaveCSS("opacity", "0");

  await preview.press("F6");
  await expect(region).toBeFocused();
  await expect(oldest).toHaveCSS("opacity", "1");
  await page.keyboard.press("Tab");
  await expect(messages.first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(messages).toHaveCount(2);
  await expect(messages.first()).toHaveAccessibleName("Bookmark saved");
  await expect(messages.first()).toBeFocused();
  await page.keyboard.press("F6");
  await expect(preview).toBeFocused();
  await expect(oldest).toHaveCSS("opacity", "0");
});
