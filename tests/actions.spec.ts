import { expect, test, type Locator } from "@playwright/test";

// Paint over the actual canvas to resolve color-mix() and the translucent selected fill.
const contrast = (button: Locator) =>
  button.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) throw new Error("Missing canvas context");
    const luminance = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (value) => {
        const c = value / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = getComputedStyle(el);
    luminance(getComputedStyle(document.documentElement).backgroundColor);
    const fill = luminance(style.backgroundColor);
    const ink = luminance(style.color);
    return (Math.max(fill, ink) + 0.05) / (Math.min(fill, ink) + 0.05);
  });

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of ["/docs/getting-started", "/"]) {
    test(`Save book keeps its size and contrast in ${colorScheme} mode on ${path}`, async ({ page }) => {
      const reduced = path === "/";
      await page.emulateMedia({ colorScheme, reducedMotion: reduced ? "reduce" : "no-preference" });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const action = page.getByRole("button", { name: "Save book", exact: true });
      const size = () => action.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
      await expect(action).toHaveAttribute("aria-pressed", "false");
      const initial = await size();
      await action.hover();
      const width = () => action.evaluate((el) => el.getBoundingClientRect().width);
      const resting = await width();
      await page.mouse.down();
      await expect.poll(async () => (await width()) / resting).toBeCloseTo(reduced ? 1 : 0.975, 3);
      await page.mouse.up();
      await expect(action).toHaveAttribute("aria-pressed", "true");
      await expect(action).toHaveText("Saved", { useInnerText: true });
      const check = action.locator('svg:visible path[pathLength="1"]');
      await expect(check).toHaveCSS("stroke-dashoffset", "0px");
      // Check the declared motion policy without sampling an in-flight frame.
      await expect(check).toHaveCSS("transition-duration", reduced ? "0s" : "0.18s");
      expect(await size()).toEqual(initial);
      expect(await action.evaluate((el) => el.matches(":hover"))).toBe(true);
      expect(await contrast(action)).toBeGreaterThanOrEqual(4.5);
      await page.mouse.move(1, 1);
      expect(await contrast(action)).toBeGreaterThanOrEqual(4.5);
      await action.hover();
      expect(await contrast(action)).toBeGreaterThanOrEqual(4.5);

      await action.press("Space");
      await expect(action).toBeFocused();
      await expect(action).toHaveAttribute("aria-pressed", "false");
      await expect(action).toHaveText("Save book", { useInnerText: true });
      expect(await size()).toEqual(initial);
      expect(await contrast(action)).toBeGreaterThanOrEqual(4.5);
    });
  }
}

test("a copy confirms success only, announces failures and restores the original icon", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/iconography");
  const copy = page.getByRole("button", { name: "Copy icon import" });
  const check = copy.locator(".tact-check");
  await copy.click();
  await expect(check).toBeVisible();
  await expect(page.getByText("Import copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("import { CopyIcon }");
  await copy.click();
  await expect(check).toBeVisible();
  await expect(check).toBeHidden();
  await expect(copy).toBeFocused();
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error("Clipboard unavailable");
    };
  });
  await copy.press("Enter");
  await expect(page.getByText(/Clipboard unavailable/)).toBeVisible();
  await expect(check).toBeHidden();
  await expect(copy).not.toHaveAttribute("aria-pressed");
});

for (const [component, before, after] of [
  ["divider", "Hide sessions", "Show sessions"],
  ["metric", "Hide amount", "Show amount"],
  ["skeleton", "Show content", "Show placeholder"],
] as const) {
  test(`${component} keeps its button in place and exposes only the current action`, async ({
    page,
  }) => {
    await page.goto(`/components/${component}`);
    await page.evaluate(() => document.fonts.ready);
    const original = page.getByRole("button", { name: before, exact: true });
    const alternate = page.getByRole("button", { name: after, exact: true });
    const geometry = (button: Locator) =>
      button.evaluate((el: HTMLElement) => [
        el.offsetLeft,
        el.offsetTop,
        el.offsetWidth,
        el.offsetHeight,
      ]);
    const position = await geometry(original);
    await original.press("Enter");
    await expect(alternate).toBeFocused();
    if (component === "divider") await expect(alternate).toHaveAttribute("aria-expanded", "false");
    expect(await geometry(alternate)).toEqual(position);
    await alternate.press("Enter");
    await expect(original).toBeFocused();
    expect(await geometry(original)).toEqual(position);
  });
}

test("logging reserves the icon slot while pending and confirms once the total changes", async ({
  page,
}) => {
  await page.goto("/components/button");
  await page.evaluate(() => document.fonts.ready);
  const log = page.getByRole("button", { name: "Log 5 min" });
  const size = () => log.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
  const original = await size();
  await log.press("Enter");
  await expect(log).toBeDisabled();
  await expect(log).toBeFocused();
  await page.keyboard.press("Space");
  await expect(log.locator(".tact-spinner")).toBeVisible();
  await expect(log.locator(".tact-check")).toBeHidden();
  expect(await size()).toEqual(original);
  await expect(page.getByText("15 min today", { exact: true })).toBeVisible();
  await expect(log).toBeFocused();
  await expect(log.locator(".tact-check")).toBeVisible();
  expect(await size()).toEqual(original);
  await page.getByRole("button", { name: "Undo 5 min" }).click();
  await expect(log.locator(".tact-check")).toBeHidden();
  await expect(page.getByText("10 min today", { exact: true })).toBeVisible();
});
