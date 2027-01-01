import { expect, type Page, test } from "@playwright/test";
import { openPreview } from "./preview";

test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

// A consumer can style scrollbars even on touch devices. WebKit needs this rule
// on first layout to reproduce its narrower fixed-position containing block.
async function styleScrollbar(page: Page) {
  await page.route("**/components/drawer", async (route) => {
    const response = await route.fetch();
    const css = "html::-webkit-scrollbar,body::-webkit-scrollbar{width:var(--tact-scrollbar-grab)}";
    const body = (await response.text()).replace("</head>", `<style>${css}</style></head>`);
    await route.fulfill({ response, body });
  });
}

async function checkDrawer(page: Page, touch: boolean, expected?: "overlay" | "inset" | "mirrored") {
  await openPreview(page, "drawer");
  if (expected === "mirrored") {
    await page.addStyleTag({ content: "html { scrollbar-gutter: stable both-edges }" });
  }
  const layout = await page.evaluateHandle(async () => {
    const root = document.documentElement;
    root.style.scrollPaddingTop = "80px";
    const section = document.createElement("section");
    section.innerHTML = `
      <div style="aspect-ratio:2"></div>
      <h2 id="drawer-target">More books</h2>
      <img src="/folio/creative.svg" alt="" style="width:25%;height:auto">
      <p>${"The small library with a long name. ".repeat(12)}</p>
      <div style="height:100vh"></div>`;
    document.body.append(section);
    await section.querySelector("img")?.decode();
    await document.fonts.ready;
    const size = () => [
      document.body.offsetWidth,
      ...Array.from(section.children, (el) => el.clientHeight),
    ];
    const initial = size();
    const changes: number[][] = [];
    const observer = new ResizeObserver(() => {
      const current = size();
      if (current.some((n, i) => n !== initial[i])) changes.push(current);
    });
    for (const el of [document.body, ...section.children]) observer.observe(el);
    return { changes, observer, gutter: innerWidth - root.clientWidth };
  });
  const gutter = await layout.evaluate((l) => l.gutter);
  if (expected === "overlay") expect(gutter).toBe(0);
  if (expected === "inset") expect(gutter).toBeGreaterThan(0);

  const root = page.locator("html");
  const backdrop = page.locator(".tact-backdrop");
  const trigger = page.getByRole("button", { name: "Open library" });
  const drawer = page.getByRole("dialog", { name: "Your library" });
  const activate = touch ? "tap" : "click";
  const bounds = () =>
    page.evaluate(() => {
      const { x, width } = document.body.getBoundingClientRect();
      return { x, width };
    });
  const before = await bounds();
  const locked = () =>
    page.evaluate(() =>
      [document.documentElement, document.body].some(
        (el) => getComputedStyle(el).overflowY === "hidden",
      ),
    );
  for (const navigate of [true, false]) {
    await trigger[activate]();
    await expect(backdrop).toHaveCSS("opacity", "1");
    await expect
      .poll(() => drawer.evaluate((el) => el.getBoundingClientRect().right))
      .toBe(page.viewportSize()?.width);
    expect.soft(await bounds()).toEqual(before);
    if (expected !== "mirrored") await expect(root).toHaveCSS("margin-inline-end", `${gutter}px`);
    expect(await backdrop.evaluate((el) => el.getBoundingClientRect().width)).toBe(
      page.viewportSize()?.width,
    );
    await expect.poll(locked).toBe(true);

    if (navigate) {
      // Use the preview's real link and Close action, leaving fragment scrolling to the browser.
      const link = drawer.getByRole("link", { name: "The Creative Act" });
      await link.evaluate((el) => {
        el.setAttribute("href", "#drawer-target");
        const close = el
          .closest('[role="dialog"]')
          ?.querySelector<HTMLButtonElement>('button[aria-label="Close"]');
        if (!close) throw new Error("Missing drawer Close button");
        el.addEventListener("click", () => close.click(), { once: true });
      });
      await link[activate]();
    } else {
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
    await expect(backdrop).toHaveCount(0);
    await expect.poll(locked).toBe(false);
    await expect(root).not.toHaveClass(/tact-dialog-open/);
    expect(await bounds()).toEqual(before);
    if (navigate) {
      await expect(page).toHaveURL(/#drawer-target$/);
      await expect
        .poll(() =>
          page
            .locator("#drawer-target")
            .evaluate((el) =>
              Math.abs(
                el.getBoundingClientRect().top -
                  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
              ),
            ),
        )
        .toBeLessThanOrEqual(1);
    }
  }
  expect(
    await layout.evaluate(({ observer, changes }) => {
      observer.disconnect();
      return changes;
    }),
  ).toEqual([]);
}

test("a drawer preserves responsive content and native fragment navigation", async ({ page }) => {
  await checkDrawer(page, false);
});

test("a drawer preserves both edges of a centered page with mirrored gutters", async ({ page }) => {
  await checkDrawer(page, false, "mirrored");
});

test.describe("touch", () => {
  // WebKit emulates a phone with overlay scrollbars. Chromium keeps desktop
  // viewport semantics so a touch screen can still have a real scrollbar.
  test.use({
    hasTouch: true,
    isMobile: async ({ browserName }, use) => use(browserName === "webkit"),
  });
  for (const [width, height, styled] of [
    [390, 844, true],
    [320, 568, false],
    [768, 1024, true],
  ] as const) {
    test(`drawer preserves layout and anchors at ${width}×${height}`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height });
      if (styled) await styleScrollbar(page);
      if (width === 768) await page.emulateMedia({ reducedMotion: "reduce" });
      const scrollbars = { webkit: "overlay", chromium: "inset", firefox: undefined } as const;
      await checkDrawer(page, true, scrollbars[browserName]);
    });
  }
});

test("nested confirmation retains the outer dialog's lock and gutter until its exit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/examples/reader");
  const settings = page.getByRole("button", { name: "Settings" });
  const reset = page.getByRole("button", { name: "Reset reading data" });
  const backdrops = page.locator(".tact-backdrop");
  const width = () => page.evaluate(() => document.body.offsetWidth);
  const before = await width();
  await settings.click();
  await reset.click();
  await expect(backdrops).toHaveCount(2);
  expect(await width()).toBe(before);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(backdrops).toHaveCount(1);
  await expect(reset).toBeFocused();
  expect(await width()).toBe(before);
  await page.keyboard.press("Escape");
  await expect(backdrops).toHaveCount(0);
  await expect(settings).toBeFocused();
  expect(await width()).toBe(before);
});
