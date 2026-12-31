import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { productThemes, tokens } from "@tact-ui/tokens";

function rgb(hex: string) {
  return `rgb(${hex.slice(1).match(/../g)?.map((channel) => Number.parseInt(channel, 16)).join(", ")})`;
}

test("product presets apply paired colors, type and proportions without changing local state", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/product-themes");
  await expect(page.getByRole("button", { name: "Search documentation" })).toHaveAttribute(
    "aria-keyshortcuts", /Control\+K/,
  );
  const choose = page.getByRole("combobox", { name: "Product" });
  const preview = page.locator(".guide-preview");
  const button = preview.getByRole("button", { name: "Review preferences" });
  const daily = preview.getByRole("switch", { name: "Daily digest" });
  await daily.click();
  await expect(daily).not.toBeChecked();
  for (const [id, preset] of Object.entries(productThemes)) {
    await choose.click();
    await page.getByRole("option", { name: new RegExp(id.replaceAll("-", " "), "i") }).click();
    await expect(preview).toHaveAttribute("data-tact-product", id);
    await expect(daily).not.toBeChecked();
    const radius = tokens.light[`corners.${preset.corners}.control`];
    const height = tokens.light[`density.${preset.density}.control.height`];
    await expect(button).toHaveCSS("border-radius", `${radius}px`);
    await expect(button).toHaveCSS("min-height", `${height}px`);
    const fonts = { serif: /ui-serif/, sans: /Sunghyun Sans/, rounded: /ui-rounded/ };
    await expect(button).toHaveCSS("font-family", fonts[preset.typography]);
    for (const appearance of ["light", "dark"] as const) {
      await page.getByRole("radio", { name: new RegExp(`^${appearance}$`, "i") }).click();
      await expect(button).toHaveCSS("background-color", rgb(preset.accent[appearance]));
      await expect(button).toHaveCSS(
        "color",
        rgb(tokens[appearance]["color.action.primary.foreground"]),
      );
    }
  }
  await choose.click();
  await page.getByRole("option", { name: "Rezly v1" }).click();
  await page.getByRole("button", { name: "Copy React theme" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'product="rezly-v1" data-tact-theme="dark"',
  );
  await page.getByRole("button", { name: "Copy SwiftUI theme" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(".tactProductTheme(.rezlyV1)");
  await expect(page.locator("html")).not.toHaveAttribute("data-tact-product");
});

test("a product-only scope keeps its portal, follows system appearance and honors reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/docs/product-themes");
  const scope = page.locator(".guide-preview");
  await expect(scope).not.toHaveAttribute("data-tact-theme");
  const button = scope.getByRole("button", { name: "Review preferences" });
  const preset = productThemes["rezly-v1"];
  await expect(button).toHaveCSS("background-color", rgb(preset.accent.dark));
  const durations = await scope.evaluate((element) =>
    ["press", "selection", "transition", "gesture"].map((role) =>
      Number.parseFloat(getComputedStyle(element).getPropertyValue(`--tact-duration-${role}`)),
    ),
  );
  expect(durations).toEqual([0, 0, 0, 0]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await button.click();
  const dialog = scope.getByRole("dialog", { name: "Notification summary" });
  await expect(dialog).toBeVisible();
  const done = dialog.getByRole("button", { name: "Done" });
  await expect(done).toHaveCSS("background-color", rgb(preset.accent.dark));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await expect(done).toHaveCSS("background-color", rgb(preset.accent.light));
  await done.click();
  await expect(button).toBeFocused();
  await scope.evaluate((node) => {
    node.dataset.tactCorners = "sharp";
    node.dataset.tactDensity = "compact";
  });
  await expect(button).toHaveCSS("border-radius", "4px");
  await expect(button).toHaveCSS("min-height", "36px");
  const { violations } = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]);
});

test("both switch positions remain visible in forced colors at large text sizes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/docs/product-themes");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeInViewport();
  const switches = page.locator(".guide-preview .tact-switch");
  await expect(switches).toHaveCount(2);
  const [checked, unchecked] = await switches.evaluateAll((items) =>
    items.map((el) => {
      const thumb = el.querySelector(".tact-thumb");
      if (!thumb) throw Error("Missing switch thumb");
      return {
        thumb: getComputedStyle(thumb).backgroundColor,
        track: getComputedStyle(el).backgroundColor,
      };
    }),
  );
  expect(checked.thumb).not.toEqual(checked.track);
  expect(checked.thumb).toEqual(unchecked.thumb);
});
