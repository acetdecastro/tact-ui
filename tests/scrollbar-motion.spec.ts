import { expect, test, type Page } from "@playwright/test";
import { openGuide, pauseClock } from "./preview";

test.use({
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
  viewport: { width: 1200, height: 805 },
});

const clear = "rgba(0, 0, 0, 0)";
const guide = "/docs/layout-patterns#scrollbars";
async function ready(page: Page, path: string) {
  await openGuide(page, path);
  await page.evaluate(() => document.fonts.ready);
}

// Decode the actual raster, including the native scrollbar. Computed styles
// alone don't tell us whether a browser invalidated and repainted the thumb.
async function stripe(page: Page, x: number, y: number, horizontal = false) {
  const image = await page.screenshot({
    clip: { x, y, width: horizontal ? 1 : 11, height: horizontal ? 11 : 1 },
  });
  return page.evaluate(
    async (url) => {
      const bitmap = await createImageBitmap(await (await fetch(url)).blob());
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) throw new Error("Missing test canvas");
      ctx.drawImage(bitmap, 0, 0);
      const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
      return Array.from(data).filter((_, i) => i % 4 !== 3);
    },
    `data:image/png;base64,${image.toString("base64")}`,
  );
}

function expectStripe(pixels: number[], canvas: number, ink = canvas) {
  // Each color channel, with one level of tolerance for alpha rounding.
  const expected = pixels.map((_, i) => (i < 6 || i >= 27 ? canvas : ink));
  expect(pixels.map((value, i) => (Math.abs(value - expected[i]) <= 1 ? expected[i] : value))).toEqual(
    expected,
  );
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`${colorScheme} nested scrollports isolate both axes and keep the grab area through release`, async ({
    page,
    browserName,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await ready(page, guide);
    const outer = page.getByRole("navigation", { name: "Foundation guides" });
    const inner = outer.getByRole("list", { name: "Scrollable components" });
    // A local timing override must not re-enable motion for this reader.
    await outer.evaluate((el) => el.style.setProperty("--tact-duration-scrollbar", "1s"));
    await inner.scrollIntoViewIfNeeded();
    const box = await outer.boundingBox();
    const row = await inner.boundingBox();
    if (!box || !row) throw new Error("Missing scrollports");
    const snap = browserName === "webkit" ? Math.floor : Math.round;
    const x = snap(box.x + box.width) - 12;
    const y = Math.round(box.y) + 40;
    const rowX = Math.round(row.x) + 55;
    const rowY = Math.round(row.y + row.height) - 11;
    const [canvas, normal, hover, pressed] =
      colorScheme === "light" ? [255, 198, 180, 166] : [12, 68, 62, 57];
    const outerPixels = () => stripe(page, x, y);
    const innerPixels = () => stripe(page, rowX, rowY, true);
    await page.mouse.move(330, 150);
    await expect(outer).toHaveCSS("--tact-thumb-y", clear);
    await page.mouse.move(x - 60, y + 56);
    await expect(outer).not.toHaveCSS("--tact-thumb-y", clear);
    await expect(inner).toHaveCSS("--tact-thumb-x", clear);
    expect(await outer.evaluate((el) => el.getAnimations().length)).toBe(0);
    if (browserName === "firefox") {
      // Firefox on macOS can omit overlay scrollbars from headless screenshots.
      await expect(inner).toHaveCSS("scrollbar-color", /rgba\(0, 0, 0, 0\)/);
      await expect(outer).toHaveCSS("scrollbar-color", /0\.24/);
    } else {
      expectStripe(await outerPixels(), canvas, normal);
      expectStripe(await innerPixels(), canvas);
      await page.mouse.move(x + 4, y);
      expectStripe(await outerPixels(), canvas, hover);
      await page.mouse.down();
      expectStripe(await outerPixels(), canvas, pressed);
      await page.mouse.move(x + 34, y + 30, { steps: 4 });
      await expect.poll(() => outer.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
      expectStripe(await stripe(page, x, y + 30), canvas, pressed);
      await page.mouse.up();
      expectStripe(await stripe(page, x, y + 30), canvas);
      await outer.evaluate((el) => el.scrollTo(0, 0));
    }

    await page.mouse.move(rowX, rowY - 20);
    await expect(outer).toHaveCSS("--tact-thumb-y", clear);
    await expect(inner).not.toHaveCSS("--tact-thumb-x", clear);
    if (browserName !== "firefox") {
      expectStripe(await outerPixels(), canvas);
      expectStripe(await innerPixels(), canvas, normal);
      await page.mouse.move(rowX, rowY + 4);
      expectStripe(await innerPixels(), canvas, hover);
      await page.mouse.down();
      expectStripe(await innerPixels(), canvas, pressed);
      await page.mouse.move(rowX + 42, rowY - 85);
      await page.mouse.up();
    } else {
      await page.mouse.wheel(90, 0);
    }
    await expect.poll(() => inner.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await outer.evaluate((el) => el.scrollTop)).toBe(0);
    expect(await outer.boundingBox()).toEqual(box);
    expect(await inner.boundingBox()).toEqual(row);
    await page.getByRole("switch", { name: "Increase thumb contrast" }).click();
    await outer.hover();
    await expect(outer).toHaveCSS(
      "--tact-thumb-y",
      await outer.evaluate((el) => {
        const probe = document.createElement("span");
        probe.style.color = "var(--tact-color-text-muted)";
        el.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      }),
    );
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`${colorScheme} vertical page thumb stays painted at rest while nested scroll activity expires`, async ({
    page,
    browserName,
  }) => {
    await page.clock.install();
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await ready(page, "/components");
    const root = page.locator("html");
    const rail = page.getByRole("navigation", { name: "Component index" });
    const [canvas, normal, hover, pressed] =
      colorScheme === "light" ? [255, 198, 180, 166] : [12, 68, 62, 57];
    const pixels = () => stripe(page, 1189, 24);
    await page.mouse.move(690, 150);
    await expect(root).toHaveCSS("--tact-scrollbar-grab", "11px");
    await expect(root).toHaveCSS("--tact-scrollbar-thickness", "7px");
    await expect(root).not.toHaveCSS("--tact-thumb-y", clear);
    if (browserName !== "firefox") {
      expectStripe(await pixels(), canvas, normal);
      await page.mouse.move(1195, 24);
      expectStripe(await pixels(), canvas, hover);
      await page.mouse.down();
      expectStripe(await pixels(), canvas, pressed);
      await page.mouse.up();
      await page.mouse.move(690, 150);
    } else {
      await expect(root).toHaveCSS("scrollbar-color", /0\.24/);
    }
    await pauseClock(page);
    for (const top of [40, 80]) {
      await rail.evaluate((el, value) => new Promise<void>((resolve) => {
        el.addEventListener("scroll", () => resolve(), { once: true });
        el.scrollTop = value;
      }), top);
      await page.clock.runFor(399);
      await expect(rail).not.toHaveCSS("--tact-thumb-y", clear);
    }
    await page.clock.runFor(1);
    await expect(rail).toHaveCSS("--tact-thumb-y", clear);
    await page.evaluate(() => window.scrollTo(0, 100));
    await page.clock.runFor(800);
    await expect(root).not.toHaveCSS("--tact-thumb-y", clear);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.clock.runFor(800);
    await expect(root).not.toHaveCSS("--tact-thumb-y", clear);
    if (browserName !== "firefox") expectStripe(await pixels(), canvas, normal);
  });
}

// WebKit can invalidate scrollbar styles during screenshots. Sample its live
// compositor instead, holding each midpoint until a frame actually arrives.
async function sampleFrames(page: Page, enabled: boolean, x: number, y: number) {
  let frame: Buffer | undefined;
  if (enabled) {
    await page.screencast.start({
      size: { width: 1200, height: 805 },
      quality: 100,
      fps: 30,
      onFrame: ({ data }) => {
        frame = data;
      },
    });
  }
  const painted = async (expected: number) => {
    if (!enabled) return;
    // Allow JPEG rounding, including when tracing downsamples the frame.
    await expect
      .poll(async () => {
        if (!frame) return Number.NaN;
        return page.evaluate(
          async ({ url, x, y }) => {
            const ctx = document.createElement("canvas").getContext("2d");
            if (!ctx) throw new Error("Missing canvas");
            const bitmap = await createImageBitmap(await (await fetch(url)).blob());
            ctx.drawImage(bitmap, -x, -y, 1200, 805);
            bitmap.close();
            return ctx.getImageData(0, 0, 1, 1).data[0];
          },
          { url: `data:image/jpeg;base64,${frame.toString("base64")}`, x, y },
        );
      })
      .toBeCloseTo(expected, -1);
  };
  return painted;
}

test("the viewport gutter follows the canvas through theme changes", async ({ page, browserName }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await ready(page, "/components");
  const root = page.locator("html");
  const width = await root.evaluate((el) => el.clientWidth);
  const track = () => stripe(page, 1189, 760);
  if (browserName !== "firefox") expectStripe(await track(), 255);

  for (const theme of ["dark", "light"] as const) {
    const painted = await sampleFrames(page, browserName !== "firefox", 1195, 760);
    await root.evaluate((el, theme) => {
      el.dataset.tactTheme = theme;
      for (const animation of el.getAnimations()) {
        if ((animation as CSSTransition).transitionProperty !== "--tact-viewport-canvas") continue;
        animation.pause();
        animation.currentTime = Number(animation.effect?.getTiming().duration) / 2;
      }
    }, theme);
    // Firefox owns its thin native track. Only exposed parts have exact pixel geometry.
    try {
      await painted(134);
    } finally {
      if (browserName !== "firefox") await page.screencast.stop();
    }
    await root.evaluate((el) => {
      for (const animation of el.getAnimations()) animation.finish();
    });
    const dark = theme === "dark";
    if (browserName !== "firefox") {
      expectStripe(await track(), dark ? 12 : 255);
      expectStripe(await stripe(page, 1189, 24), dark ? 12 : 255, dark ? 68 : 198);
    } else {
      await expect(root).toHaveCSS("scrollbar-color", /transparent|rgba\(0, 0, 0, 0\)/);
    }
    expect(await root.evaluate((el) => el.clientWidth)).toBe(width);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await root.evaluate((el) => el.style.setProperty("--tact-color-canvas", "#444"));
  if (browserName !== "firefox") expectStripe(await track(), 68);
});

test("rapid reversals interpolate from the painted frame and settle without a size change", async ({
  page,
  browserName,
}) => {
  await ready(page, "/components");
  const rail = page.getByRole("navigation", { name: "Component index" });
  const box = await rail.boundingBox();
  if (!box) throw new Error("Missing sidebar");
  const x = Math.round(box.x + box.width) - 5;
  const y = Math.round(box.y) + 32;
  await expect(rail).toHaveCSS("transition-duration", /^0\.18s(, 0\.18s)*$/);
  await expect(rail).toHaveCSS(
    "transition-timing-function",
    /ease-in-out|cubic-bezier\(0.42, 0, 0.58, 1\)/,
  );

  const duration = 1600;
  await rail.evaluate(
    (el, ms) => el.style.setProperty("--tact-duration-scrollbar", `${ms}ms`),
    duration,
  );
  const painted = await sampleFrames(page, browserName !== "firefox", x, y);
  const move = (left: number) => page.mouse.move(left, y);
  const outside = x + 52;
  const pauseHalfway = () =>
    rail.evaluate((el, ms) => {
      const animations = el.getAnimations();
      if (!animations.some((a) => (a as CSSTransition).transitionProperty === "--tact-thumb-y")) {
        throw new Error("No thumb transition");
      }
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = ms / 2;
      }
      return getComputedStyle(el).getPropertyValue("--tact-thumb-y");
    }, duration);

  try {
    // Fade in, darken on hover, then fade out. Check actual pixels at 50% and 100%.
    for (const [left, midpoint, end] of [
      [x - 50, 226, 198],
      [x, 189, 180],
      [outside, 218, 255],
    ]) {
      await move(left);
      // Firefox owns hover on overlay scrollbars and may start no CSS transition.
      if (browserName !== "firefox" || left !== x) await pauseHalfway();
      await painted(midpoint);
      await rail.evaluate((el) =>
        Promise.all(
          el.getAnimations().map((a) => {
            a.play();
            return a.finished;
          }),
        ),
      );
      await painted(end);
    }
  } finally {
    if (browserName !== "firefox") await page.screencast.stop();
  }

  await move(x - 50);
  const halfway = await pauseHalfway();
  await move(outside);
  const reverse = await rail.evaluate((el) => {
    const fade = el
      .getAnimations()
      .find((a) => (a as CSSTransition).transitionProperty === "--tact-thumb-y");
    return fade?.effect?.getTiming().duration;
  });
  expect(halfway).toContain("0.12");
  expect(Number(reverse)).toBeCloseTo(duration / 2, 0);
  await move(x - 20);
  await move(outside);
  await expect(rail).toHaveCSS("--tact-thumb-y", clear);
  expect(await rail.boundingBox()).toEqual(box);
});

test("the horizontal viewport thumb stays pressed during an off-track drag", async ({
  page,
  browserName,
}) => {
  if (browserName !== "firefox") await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page, "/components");
  await page.addStyleTag({ content: "body { min-width: 1800px }" });
  const root = page.locator("html");
  await page.mouse.move(680, 772);
  await expect(root).toHaveCSS("--tact-thumb-x", clear);
  await page.mouse.move(680, 773);
  await expect(root).not.toHaveCSS("--tact-thumb-x", clear);
  const width = await root.evaluate((el) => el.clientWidth);
  if (browserName === "firefox") {
    await page.mouse.wheel(120, 0);
    await page.mouse.move(680, 350);
  } else {
    const sample = () => stripe(page, 460, 794, true);
    expectStripe(await sample(), 255, 198);
    await page.mouse.move(680, 800);
    expectStripe(await sample(), 255, 180);
    // Capturing the drag and release frames can itself take longer than the idle delay.
    await pauseClock(page);
    await page.mouse.down();
    await page.mouse.move(748, 714, { steps: 3 });
    await expect.poll(() => page.evaluate(() => window.scrollX)).toBeGreaterThan(0);
    expectStripe(await sample(), 255, 166);
    await page.mouse.up();
    expectStripe(await sample(), 255, 198);
    await page.clock.runFor(399);
    expectStripe(await sample(), 255, 198);
    await page.clock.runFor(1);
    expectStripe(await sample(), 255);
  }
  await expect.poll(() => page.evaluate(() => window.scrollX)).toBeGreaterThan(0);
  await expect(root).toHaveCSS("--tact-thumb-x", clear);
  expect(await root.evaluate((el) => el.clientWidth)).toBe(width);
});
