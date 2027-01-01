import { expect, test, type Locator } from "@playwright/test";
import { openGuide, openPreview, pauseClock } from "./preview";

// Paint over the actual canvas to resolve color-mix() and the translucent selected fill.
const contrast = (button: Locator, border = false) =>
  button.evaluate(async (el, checkBorder) => {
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
    const surface = el.closest("[data-tact-theme]") ?? document.documentElement;
    const ink = luminance(checkBorder ? style.borderTopColor : style.color);
    // Check the underlying hover fill and every resolved gradient stop.
    const stops = style.backgroundImage.match(/(?:rgba?|color)\([^)]+\)/g) ?? [];
    return Math.min(
      ...["transparent", ...stops].map((stop) => {
        luminance(getComputedStyle(surface).getPropertyValue("--tact-color-canvas"));
        luminance(style.backgroundColor);
        const fill = luminance(stop);
        return (Math.max(fill, ink) + 0.05) / (Math.min(fill, ink) + 0.05);
      }),
    );
  }, border);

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
      expect(await contrast(action)).toBeGreaterThanOrEqual(4.5);
      await action.hover();
      expect(await contrast(action)).toBeGreaterThanOrEqual(4.5);
      const width = () => action.evaluate((el) => el.getBoundingClientRect().width);
      const resting = await width();
      await page.mouse.down();
      await expect(action).toHaveCSS("box-shadow", "none");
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
  await page.clock.install();
  await openGuide(page, "/docs/iconography");
  await pauseClock(page);
  const copy = page.getByRole("button", { name: "Copy icon import" });
  const check = copy.locator(".tact-check");
  await copy.click();
  await expect(check).toBeVisible();
  await expect(page.getByText("Import copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("import { CopyIcon }");
  await copy.click();
  await expect(check).toBeVisible();
  await page.clock.resume();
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
  ["skeleton", "Replay loading", "Show content"],
] as const) {
  test(`${component} keeps its button in place and exposes only the current action`, async ({
    page,
  }) => {
    if (component === "skeleton") await page.clock.install();
    await openPreview(page, component);
    await page.evaluate(() => document.fonts.ready);
    if (component === "skeleton") await pauseClock(page);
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
  await page.clock.install();
  await openPreview(page, "button");
  await page.evaluate(() => document.fonts.ready);
  const log = page.getByRole("button", { name: "Log 5 min" });
  const size = () => log.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
  const original = await size();
  await pauseClock(page);
  await log.press("Enter");
  await expect(log).toBeDisabled();
  await expect(log).toHaveCSS("box-shadow", "none");
  await expect(log).toHaveCSS("background-image", "none");
  await expect(log).toBeFocused();
  await page.keyboard.press("Space");
  await expect(log.locator(".tact-spinner")).toBeVisible();
  await expect(log.locator(".tact-check")).toBeHidden();
  expect(await size()).toEqual(original);
  // Advance the demo save without consuming its confirmation while inspecting the spinner.
  await page.clock.runFor(650);
  await expect(page.getByText("15 min today", { exact: true })).toBeVisible();
  await expect(log).toBeFocused();
  await expect(log.locator(".tact-check")).toBeVisible();
  expect(await size()).toEqual(original);
  await page.getByRole("button", { name: "Undo 5 min" }).click();
  await expect(log.locator(".tact-check")).toBeHidden();
  await expect(page.getByText("10 min today", { exact: true })).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`button finishes and alternate labels stay legible in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const checkPair = async (control: Locator) => {
      const secondary = (await control.getAttribute("data-variant")) === "secondary";
      for (const hover of [false, true]) {
        if (hover) await control.hover();
        else await page.mouse.move(1, 1);
        expect(await contrast(control)).toBeGreaterThanOrEqual(4.5);
        if (secondary) expect(await contrast(control, true)).toBeGreaterThanOrEqual(3);
      }
    };
    await page.clock.install();
    await openPreview(page, "button");
    await page.evaluate(() => document.fonts.ready);
    const preview = page.locator(".guide-preview");
    for (const variant of ["primary", "secondary", "destructive", "ghost"]) {
      const control = preview.locator(`button[data-variant="${variant}"]`);
      await expect(control).toHaveCSS("border-radius", "12px");
      if (variant === "ghost") {
        await expect(control).toHaveCSS("background-image", "none");
        await expect(control).toHaveCSS("box-shadow", "none");
      } else {
        await expect(control).toHaveCSS("background-image", /^linear-gradient/);
        await expect(control).toHaveCSS("box-shadow", /inset/);
        await checkPair(control);
      }
    }
    const log = preview.getByRole("button", { name: "Log 5 min" });
    await pauseClock(page);
    await log.click();
    await expect(log).toBeDisabled();
    await page.clock.runFor(650);
    await expect(log.locator(".tact-check")).toBeVisible();
    await checkPair(log);
    await page.clock.resume();
    await openGuide(page, "/docs/theming");
    const sample = page.locator(".theme-sample");
    await page.getByLabel("Accent", { exact: true }).fill("#888888");
    await page
      .getByRole("radio", { name: colorScheme === "light" ? "Light" : "Dark", exact: true })
      .click();
    for (const [name, radius] of [
      ["Sharp", "4px"],
      ["Crisp", "6px"],
      ["Soft", "16px"],
      ["Round", "12px"],
    ]) {
      await page.getByRole("radio", { name, exact: true }).click();
      for (const variant of ["primary", "secondary"]) {
        const control = sample.locator(`[data-variant="${variant}"]:visible`).first();
        await expect(control).toHaveCSS("border-radius", radius);
        await checkPair(control);
      }
    }
    await page.getByRole("tab", { name: "Ledger" }).click();
    const payment = sample.getByRole("button", { name: /Mark as paid|Undo payment/ });
    const size = () => payment.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
    const initial = await size();
    await checkPair(payment);
    await payment.click();
    await expect(payment).toHaveAccessibleName("Undo payment");
    expect(await size()).toEqual(initial);
    await checkPair(payment);
  });
}

test("icon buttons share size radii and forced colors keep the focus outline", async ({ page }) => {
  await openPreview(page, "icon-button");
  const add = page.getByRole("button", { name: "Add book", exact: true });
  await expect(add).toHaveCSS("border-radius", "12px");
  await expect(add).toHaveCSS("box-shadow", /inset/);
  await expect(page.getByRole("button", { name: "Reset example" })).toHaveCSS("border-radius", "8px");
  await page.getByText("Compare states", { exact: true }).click();
  await page.getByRole("combobox", { name: "Button variant" }).click();
  await page.getByRole("option", { name: "secondary" }).click();
  const secondary = page
    .locator('.guide-states .tact-icon-button[data-variant="secondary"]:enabled')
    .first();
  await expect(secondary).toHaveCSS("box-shadow", /inset/);
  for (const [size, radius] of [
    ["sm", "8px"],
    ["md", "12px"],
    ["lg", "16px"],
  ]) {
    const segment = page.getByRole("radio", { name: size, exact: true });
    await segment.click();
    await expect(secondary).toHaveCSS("border-radius", radius);
    expect(
      await segment.evaluate(
        (el) => parseFloat(getComputedStyle(el).borderRadius) >= el.getBoundingClientRect().height / 2,
      ),
    ).toBe(true);
  }
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await add.press("Space");
  await expect(add).toBeFocused();
  await expect(add).toHaveCSS("outline-width", "2px");
  await expect(add).toHaveCSS("background-image", "none");
  await expect(add).toHaveCSS("box-shadow", "none");
  await page.goto("/examples/reader");
  await expect(page.getByRole("button", { name: "Log reading" })).toHaveCSS("border-radius", "16px");
});

test("saved corners follow the examples while the customizer stays independent", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/examples/reader");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Reading settings" });
  await dialog.getByRole("radio", { name: "Soft" }).click();
  await expect(dialog).toHaveCSS("border-radius", "28px");
  await expect(dialog.getByRole("radio", { name: "Soft" })).toBeChecked();
  expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Log reading" })).toHaveCSS("border-radius", "20px");

  await page.goto("/examples/dashboard");
  await expect(page.locator("html")).toHaveAttribute("data-tact-corners", "soft");
  await page.goto("/examples/relay");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCSS("border-radius", "16px");
  await openGuide(page, "/docs/theming");
  const sample = page.locator(".theme-sample");
  await expect(sample.getByRole("button", { name: "Preview list" })).toHaveCSS("border-radius", "12px");
  await page.getByRole("radio", { name: "Sharp" }).click();
  await expect(sample).toHaveCSS("border-radius", "12px");
  await expect(page.locator("html")).toHaveAttribute("data-tact-corners", "soft");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
