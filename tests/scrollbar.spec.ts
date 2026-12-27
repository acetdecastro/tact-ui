import { resolve } from "node:path";
import { expect, type Locator, test } from "@playwright/test";

// Chromium normally hides scrollbars in headless mode, including their drag targets.
test.use({
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
  viewport: { width: 1200, height: 805 },
});

const thumb = (area: Locator) =>
  area.evaluate((element) => {
    const bar = getComputedStyle(element, "::-webkit-scrollbar");
    const grip = getComputedStyle(element, "::-webkit-scrollbar-thumb");
    return {
      width: bar.width,
      inset: grip.borderLeftWidth,
      color: getComputedStyle(element).getPropertyValue("--tact-color-scrollbar-thumb").trim(),
      track: getComputedStyle(element, "::-webkit-scrollbar-track").backgroundColor,
    };
  });
const offset = (area: Locator) => area.evaluate((element) => element.scrollTop);
const opacity = "--tact-scrollbar-opacity";

for (const colorScheme of ["light", "dark"] as const) {
  test(`the ${colorScheme} dialog backdrop covers the page scrollbar without moving content`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const trigger = page.getByRole("button", { name: "Appearance" });
    const header = page.locator("header");
    const backdrop = page.locator(".tact-backdrop");
    const pageWidth = () => page.evaluate(() => document.documentElement.clientWidth);
    const width = await page.evaluate(() => window.innerWidth);
    const contentWidth = await pageWidth();
    expect(contentWidth).toBeLessThan(width);
    const original = await header.boundingBox();
    const sample = (x: number) => page.screenshot({ clip: { x, y: 250, width: 2, height: 4 } });
    const canvas = await sample(contentWidth - 8);

    await trigger.click();
    await expect(backdrop).toHaveCSS("opacity", "1");
    await expect(backdrop).toHaveCSS("backdrop-filter", "blur(2px)");
    await expect(page.getByRole("dialog")).toHaveCSS("filter", "none");
    expect(await header.boundingBox()).toEqual(original);
    // A fixed element can measure the full viewport and still be clipped by the gutter.
    const dimmed = await sample(contentWidth - 8);
    expect(dimmed).not.toEqual(canvas);
    expect(await sample(width - 2)).toEqual(dimmed);
    await page.screenshot({
      path: resolve(import.meta.dirname, `../docs/screenshots/dialog-${colorScheme}.png`),
    });

    await page.mouse.click(width - 1, 250);
    await expect(backdrop).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await pageWidth()).toBe(contentWidth);
    expect(await header.boundingBox()).toEqual(original);
  });

  test(`the ${colorScheme} sidebar and Select scroll independently by mouse and keyboard`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/components");
    await page.evaluate(() => document.fonts.ready);
    const rail = page.getByRole("navigation", { name: "Component index" });
    const action = page.getByRole("combobox", { name: "Preview component" });
    const menu = page.locator(".tact-popup");
    const resting = {
      width: "12px",
      inset: "4px",
      color: colorScheme === "dark" ? "#6e6e6e" : "#858585",
      track: "rgba(0, 0, 0, 0)",
    };
    expect(await thumb(rail)).toEqual(resting);
    await expect(rail).toHaveCSS(opacity, "0");
    await rail.hover();
    await expect(rail).toHaveCSS(opacity, "0");
    await action.click();
    const selected = page.getByRole("option", { name: "Button", exact: true });
    await expect(selected).toBeFocused();
    // The browser scrolls the selected item into view on open. Let its scroll
    // event reach the thumb before checking for the idle state.
    await expect(selected).toBeInViewport({ ratio: 1 });
    await menu.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    await expect(rail).toHaveCSS(opacity, "0");
    await expect(menu).toHaveCSS(opacity, "0");
    expect(await thumb(menu)).toEqual(resting);

    const bounds = await menu.boundingBox();
    if (!bounds) throw new Error("The Select popup is missing");
    const x = bounds.x + bounds.width - 7;
    // The selected option and the length of the component list determine the thumb position.
    const thumbCenter = await menu.evaluate(
      ({ scrollTop, clientHeight, scrollHeight }) =>
        ((scrollTop + clientHeight / 2) / scrollHeight) * clientHeight,
    );
    const y = bounds.y + Math.round(thumbCenter);
    // Chromium can return the resting pseudo-style while painting a hovered thumb.
    // Compare a slice through the actual grip before moving the scroll position.
    const grip = () => page.screenshot({ clip: { x: x - 6, y, width: 12, height: 4 } });
    const hidden = await grip();
    await menu.hover();
    await page.keyboard.press("ArrowDown");
    await expect(menu).toHaveCSS(opacity, "0");
    // Hover the track below the thumb, then move back to the list without leaving the popup.
    await page.mouse.move(x, bounds.y + bounds.height - 36);
    await expect(menu).toHaveCSS(opacity, "1");
    const visible = await grip();
    expect(visible).not.toEqual(hidden);
    await page.screenshot({
      path: resolve(import.meta.dirname, `../docs/screenshots/scrollbar-${colorScheme}.png`),
    });
    await menu.hover();
    await expect(menu).toHaveCSS(opacity, "0");
    expect(await grip()).toEqual(hidden);
    await page.mouse.move(x, y);
    await expect(menu).toHaveCSS(opacity, "1");
    const hovered = await grip();
    expect(hovered).not.toEqual(visible);
    const beforeDrag = await offset(menu);
    await page.mouse.down();
    expect(await grip()).not.toEqual(hovered);
    await page.mouse.move(x, y + 60, { steps: 8 });
    await page.mouse.up();
    expect(await menu.boundingBox()).toEqual(bounds);
    await expect.poll(() => offset(menu)).toBeGreaterThan(beforeDrag);
    expect(await offset(rail)).toBe(0);
    await menu.hover();
    await expect(menu).toHaveCSS(opacity, "0");
    await page.keyboard.press("End");
    await expect(page.getByRole("option", { name: "Pagination" })).toBeInViewport({ ratio: 1 });
    await expect(menu).toHaveCSS(opacity, "1");
    await page.keyboard.press("Home");
    await expect(page.getByRole("option", { name: "Container" })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(action).toBeFocused();
    await rail.hover();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => offset(rail)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(rail).toHaveCSS(opacity, "1");
    await expect(rail).toHaveCSS(opacity, "0");
    expect(await rail.evaluate((el) => el.matches(":hover"))).toBe(true);
  });
}

for (const width of [1200, 320]) {
  test(`Relay keeps the toast aligned through dialog exit and reopening at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 805 });
    await page.goto("/examples/relay?view=projects");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    const viewport = page.locator(".tact-toast-viewport");
    const toast = viewport.locator(".tact-toast");
    const backdrop = page.locator(".tact-backdrop");
    const edit = page.getByRole("button", { name: "Edit Website launch" });
    const edges = (area: Locator) =>
      area.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect();
        return [left, right];
      });
    const original = await edges(viewport);
    expect(await page.evaluate(() => document.documentElement.clientWidth)).toBeLessThan(width);

    await edit.click();
    await page.getByLabel("Description (optional)").fill("Publish the studio website.");
    expect(await edges(viewport)).toEqual(original);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(backdrop).toHaveCount(0);
    await expect(toast).toContainText("Project updated.");
    await toast.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));
    expect(await edges(toast)).toEqual(original);

    await edit.click();
    await expect(backdrop).toHaveCSS("opacity", "1");
    expect(await edges(toast)).toEqual(original);
    await page.keyboard.press("Escape");
    await expect(backdrop).toHaveCount(0);
    expect(await edges(viewport)).toEqual(original);
    expect(await edges(toast)).toEqual(original);
  });
}

test("a dialog opened from a menu covers the inherited gutter and preserves scroll", async ({
  page,
}) => {
  await page.goto("/examples/invoices");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 160));
  const action = page.getByRole("button", { name: /Actions for INV/ }).first();
  const position = await action.boundingBox();
  const scroll = await page.evaluate(() => window.scrollY);
  expect(scroll).toBeGreaterThan(0);
  await action.click();
  await page.getByRole("menuitem", { name: "View details" }).click();
  const backdrop = page.locator(".tact-backdrop");
  await expect(backdrop).toHaveCSS("opacity", "1");
  expect(
    await backdrop.evaluate((el) => document.elementFromPoint(window.innerWidth - 1, 250) === el),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(backdrop).toHaveCount(0);
  await expect(action).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  expect(await action.boundingBox()).toEqual(position);
});

test("the viewport thumb stays visible at rest while the sidebar fades independently", async ({
  page,
}) => {
  await page.goto("/components");
  await page.evaluate(() => document.fonts.ready);
  const root = page.locator("html");
  const nav = page.getByRole("navigation", { name: "Component index" });
  const sample = (y: number) => page.screenshot({ clip: { x: 1192, y, width: 4, height: 4 } });
  await page.mouse.move(690, 123);
  await expect(root).toHaveCSS(opacity, "1");
  const idle = await sample(20);
  const track = await sample(785);
  expect(idle).not.toEqual(track);
  await page.mouse.move(1194, 20);
  expect(await sample(20)).not.toEqual(idle);
  await page.mouse.move(690, 123);
  expect(await sample(20)).toEqual(idle);

  await page.keyboard.press("End");
  await expect.poll(() => offset(root)).toBeGreaterThan(0);
  await expect(nav).toHaveCSS(opacity, "0");
  // Let a nested scrollbar complete its idle fade, then compare the painted
  // viewport thumb at its new position with its original resting color.
  await nav.evaluate((el) => el.scrollBy(0, 150));
  await expect(nav).toHaveCSS(opacity, "1");
  await expect(nav).toHaveCSS(opacity, "0");
  await expect(root).toHaveCSS(opacity, "1");
  expect(await sample(20)).toEqual(track);
  expect(await sample(785)).toEqual(idle);
});

test("scrolling without hover reveals the region and reduced motion skips the fade", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components");
  const nav = page.getByRole("navigation", { name: "Component index" });
  await expect(nav).toHaveCSS(opacity, "0");
  const box = await nav.boundingBox();
  if (!box) throw new Error("The sidebar is missing");
  await page.mouse.move(box.x + box.width - 6, box.y + 90);
  expect(await nav.evaluate((el, prop) => el.style.getPropertyValue(prop), opacity)).toBe("1");
  await page.mouse.move(box.x + box.width - 14, box.y + 90);
  expect(await nav.evaluate((el, prop) => el.style.getPropertyValue(prop), opacity)).toBe("0");
  await nav.evaluate((el) => el.scrollBy(0, 150));
  await expect(nav).toHaveCSS(opacity, "1");
  await expect(nav).toHaveCSS(opacity, "0");
});

test("forced colors and touch retain system scrollbars", async ({ page, browser }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/docs/layout-patterns#scrollbars");
  const sample = page.getByRole("navigation", { name: "Foundation guides" });
  expect((await thumb(sample)).width).toBe("auto");
  await sample.getByRole("link").last().focus();
  await expect.poll(() => offset(sample)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Appearance" }).click();
  await expect(page.locator(".tact-backdrop")).toHaveCSS("backdrop-filter", "none");
  await page.keyboard.press("Escape");

  const touch = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  await touch.goto(page.url());
  const list = touch.getByRole("navigation", { name: "Foundation guides" });
  expect((await thumb(list)).width).toBe("auto");
  await touch.close();
});
