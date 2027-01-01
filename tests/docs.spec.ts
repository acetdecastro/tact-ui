import { test, expect } from "@playwright/test";

test("search shortcut, component preview controls and clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(page.locator(".key-face svg.kubai-icon-command")).toBeVisible();
  await page.getByRole("button", { name: /Search with Command/ }).click();
  await expect(page.locator(".guide-shortcuts svg.kubai-line")).toHaveCount(3);
  const field = page.getByRole("combobox", { name: "Search documentation" });
  await expect(field).toBeFocused();
  await field.fill("absent");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /Search with Command/ })).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(field).toBeFocused();
  await field.fill("button");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/components\/button$/);
  const log = page.getByRole("button", { name: "Log 5 min" });
  await expect(log).toHaveCSS("min-height", "44px");
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await expect(log).toHaveCSS("min-height", "36px");
  await log.click();
  await expect(page.getByText("15 min today", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reset example" }).click();
  await expect(page.getByText("10 min today", { exact: true })).toBeVisible();
  const copy = page.getByRole("button", { name: "Copy code" });
  const snippet = page.locator(".guide-code code");
  await expect(snippet.locator(".keyword").first()).toHaveText("import");
  await expect(snippet.locator(".tag .class-name").first()).toBeVisible();
  await copy.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await snippet.textContent());
  await expect(copy.locator(".tact-check")).toBeVisible();
  await expect(page.getByText("Copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('from "@tact-ui/react"');
});
test("documentation navigation works at narrow widths", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Colors" }).click();
  await expect(page.locator("h1")).toHaveText("Colors");
  await expect(page.getByRole("dialog")).toBeHidden();
});
test("Kubai stroke and size controls, default stillness, an opt-in animation and reduced motion", async ({
  page,
}) => {
  await page.goto("/docs/iconography");
  await expect(page.locator(".icon-grid svg")).toHaveCount(6);
  await page.getByRole("combobox", { name: /Size/ }).click();
  await page.getByRole("option", { name: "48", exact: true }).click();
  await expect(page.locator(".icon-grid svg").first()).toHaveAttribute("width", "48");
  await page.getByRole("combobox", { name: /Line stroke/ }).click();
  await page.getByRole("option", { name: "2", exact: true }).click();
  await expect(page.locator(".icon-grid .kubai-line path").first()).toHaveAttribute("stroke-width", "2");
  const download = page.getByRole("button", { name: "Download example" });
  const glyph = download.locator("svg");
  // Kubai initializes identity transforms independently of motion. Only the
  // Download animation draws/erases line segments via stroke-dasharray.
  const animated = () => glyph.locator("[stroke-dasharray]").count();
  await download.hover({ position: { x: 10, y: 12 } });
  await page.waitForTimeout(120);
  expect(await animated()).toBe(0);
  const motion = page.getByRole("switch");
  await motion.click();
  await download.hover({ position: { x: 10, y: 12 } });
  await expect.poll(animated, { intervals: [16, 32, 64] }).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await motion.click();
  await page.keyboard.press("Tab");
  await expect(download).toBeFocused();
  await page.waitForTimeout(120);
  expect(await animated()).toBe(0);
  await expect(download).toHaveCSS("outline-style", "solid");
  const file = page.waitForEvent("download");
  await download.press("Enter");
  expect((await file).suggestedFilename()).toBe("Locks.tsx");
});

test("the component directory prefetches only the focused or hovered guide", async ({ page }) => {
  test.skip(!!process.env.TACT_DEV, "Next.js prefetching runs in production builds");
  const guides = new Set<string>();
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/components/")) guides.add(pathname);
  });
  await page.goto("/components", { waitUntil: "networkidle" });
  expect(guides.size).toBe(0);
  const gallery = page.locator(".guide-gallery");
  await gallery.getByRole("link", { name: "Sidebar", exact: true }).focus();
  await expect.poll(() => [...guides]).toEqual(["/components/sidebar"]);
  await gallery.getByRole("link", { name: "CommandPalette", exact: true }).hover();
  await expect.poll(() => [...guides]).toEqual(["/components/sidebar", "/components/command-palette"]);
});

test("gallery switches the live example and opens its source", async ({ page }) => {
  await page.goto("/components");
  await page.getByRole("combobox", { name: "Preview component" }).click();
  await page.getByRole("option", { name: "Dialog", exact: true }).click();
  await page.getByRole("link", { name: "View guide" }).click();
  await expect(page.locator("h1")).toHaveText("Dialog");
  await expect(page.locator("pre")).toContainText("function DialogExample");
});

test("feedback icons use the theme's semantic ink and retain text in forced colors", async ({
  page,
}) => {
  await page.goto("/docs/iconography");
  for (const colorScheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const [tone, name] of [
      ["success", "circle-check"],
      ["warning", "triangle-alert"],
      ["error", "circle-x"],
    ]) {
      const icon = page.locator(`.tact-notice[data-tone="${tone}"] .kubai-duotone.kubai-icon-${name}`);
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(
        await icon.evaluate((svg, tone) => {
          const css = getComputedStyle(svg);
          const token = css.getPropertyValue(`--tact-color-${tone}`).trim();
          const probe = document.createElement("span");
          probe.style.color = token;
          svg.parentElement?.append(probe);
          const expected = getComputedStyle(probe).color;
          probe.remove();
          return (
            !!token && expected === css.color && css.getPropertyValue("--kd-b").includes("transparent")
          );
        }, tone),
      ).toBe(true);
    }
  }
  await page.emulateMedia({ forcedColors: "active" });
  await expect(page.locator(".tact-notice").getByText("Payment recorded.")).toBeVisible();
});

test("Ledger export animates only when enabled and motion is allowed", async ({ page }) => {
  await page.goto("/examples/invoices");
  await expect(page.locator('nav [aria-current="page"] .kubai-duotone')).toBeVisible();
  const action = page.getByRole("button", { name: "Export invoices", exact: true });
  await expect(action).toBeEnabled();

  // Kubai removes the dash attributes when the drawing finishes, even during hover.
  // Record the whole hover so a short animation cannot fall between assertions.
  async function checkHover(shouldAnimate: boolean) {
    const drawing = await action.evaluateHandle((button) => {
      const state = { seen: false };
      const observer = new MutationObserver(() => {
        state.seen = true;
      });
      observer.observe(button, {
        subtree: true,
        attributes: true,
        attributeFilter: ["stroke-dasharray"],
      });
      return { state, observer };
    });
    try {
      await action.hover({ force: await action.isDisabled() });
      const seen = () => drawing.evaluate(({ state }) => state.seen);
      if (shouldAnimate) {
        await expect.poll(seen).toBe(true);
      } else {
        await page.waitForTimeout(150);
        expect(await seen()).toBe(false);
      }
    } finally {
      await drawing.evaluate(({ observer }) => observer.disconnect());
      await drawing.dispose();
      await page.mouse.move(1, 1);
    }
  }

  await checkHover(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(action.locator("[stroke-dasharray]")).toHaveCount(0);
  await checkHover(false);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByLabel("Search invoices").fill("not-an-invoice");
  await expect(action).toBeDisabled();
  await checkHover(false);
});

test("Tailwind guide scopes the live comparison and copies each card", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/installation");
  await page.locator("article").getByRole("link", { name: "Tailwind CSS" }).click();
  await expect(page).toHaveURL(/\/docs\/tailwind-css$/);
  const sample = page.locator(".tailwind-samples");
  const cards = sample.locator(".tact-card");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toHaveCSS("padding", "20px");
  await expect(cards.nth(1)).toHaveCSS("padding", "24px");
  await expect(cards.nth(2)).toHaveCSS("padding", "24px");
  const positions = () => cards.evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top));
  expect(new Set(await positions()).size).toBe(1);
  const root = page.locator("html");
  const theme = await root.getAttribute("data-tact-theme");
  const corners = await root.getAttribute("data-tact-corners");
  await page.getByRole("radio", { name: "Dark" }).click();
  await page.getByRole("radio", { name: "Sharp" }).click();
  await expect(sample).toHaveAttribute("data-tact-theme", "dark");
  await expect(cards.nth(0)).toHaveCSS("border-radius", "6px");
  await expect(cards.nth(1)).toHaveCSS("border-radius", "8px");
  await expect(cards.nth(2)).toHaveCSS("border-radius", "6px");
  expect(await root.getAttribute("data-tact-theme")).toBe(theme);
  expect(await root.getAttribute("data-tact-corners")).toBe(corners);
  await page.setViewportSize({ width: 320, height: 800 });
  expect(new Set(await positions()).size).toBe(3);
  const toggle = cards.first().getByRole("switch");
  await toggle.press("Space");
  await expect(toggle).not.toBeChecked();
  await expect(cards.last().getByRole("switch")).toBeChecked();
  const tabs = page.getByRole("tablist", { name: "Card source" });
  for (const [index, name] of ["Default", "Native", "Tokens"].entries()) {
    const tab = tabs.getByRole("tab", { name });
    if (index) await tabs.getByRole("tab", { selected: true }).press("ArrowRight");
    await expect(tab).toHaveAttribute("aria-selected", "true");
    const panel = page.getByRole("tabpanel", { name });
    const source = await panel.locator("code").textContent();
    expect(source).toContain(["<Card>", "rounded-lg p-6", "rounded-tact-surface"][index]);
    await panel.getByRole("button", { name: `Copy ${name} card` }).press("Enter");
    await expect(panel.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  }
});
