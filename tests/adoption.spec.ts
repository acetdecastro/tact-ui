import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { openPreview } from "./preview";
import tokens from "@tact-ui/tokens/manifest.json" with { type: "json" };
import { allComponents } from "../apps/showcase/docs/routes";
import pkg from "../package.json" with { type: "json" };

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])).toEqual([]);
}

async function search(page: Page, text: string) {
  await expect(page.getByRole("button", { name: "Search documentation" })).toHaveAttribute(
    "aria-keyshortcuts",
    /Control\+K/,
  );
  await page.keyboard.press("Control+k");
  const field = page.getByRole("combobox", { name: "Search documentation" });
  await expect(field).toBeFocused();
  await field.pressSequentially(text);
  await expect(page.locator(".guide-result[data-highlighted]")).toBeVisible();
  return field;
}

test("search ranks components, navigates by arrow keys, jumps to props and changes appearance", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search documentation" }).focus();
  const field = await search(page, "button");
  const current = page.locator(".guide-result[data-highlighted] span");
  await expect(current).toHaveText("Button");
  await field.press("ArrowDown");
  await expect(current).toHaveText("IconButton");
  await field.press("ArrowUp");
  await expect(current).toHaveText("Button");
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(page).toHaveURL(/components\/icon-button$/);
  await (await search(page, "button alternate")).press("Enter");
  await expect(page).toHaveURL(/components\/button#props$/);
  await expect(page.locator("#props")).toBeInViewport();
  await (await search(page, "dark theme")).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-tact-theme", "dark");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-tact-theme", "dark");
  await page.getByRole("button", { name: "Search documentation" }).click();
  await scan(page);
  await page.keyboard.press("Meta+k");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Search documentation" })).toBeFocused();
});

test("search reaches token and icon entries at phone width", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await page.getByRole("button", { name: "Search documentation" }).click();
  const field = page.getByRole("combobox", { name: "Search documentation" });
  await field.fill("--tact-color-text-primary");
  await page.getByRole("option", { name: /color.text.primary/ }).click();
  await expect(page.locator(".guide-tokens :target")).toBeInViewport();
  await expect(page.locator(".guide-tokens :target")).toContainText("--tact-color-text-primary");
  await (await search(page, "filtericon")).press("Enter");
  await expect(page.locator(".guide-icons :target")).toBeInViewport();
  await expect(page.locator("#FilterIcon")).toBeFocused();
  await (await search(page, "BellIcon")).press("Enter");
  // The exiting dialog can restore focus after the browser focuses the fragment.
  await expect(page.locator(".guide-search")).toHaveCount(0);
  await expect(page.locator("#BellIcon")).toBeFocused();
  await page.keyboard.press("Tab");
  const copy = page.getByRole("button", { name: "Copy BellIcon import" });
  await expect(copy).toBeFocused();
  await copy.click();
  await expect(page.getByText("BellIcon copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("import { BellIcon }");
});

test("search indexes grouped props and component helpers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search documentation" }).click();
  const field = page.getByRole("combobox", { name: "Search documentation" });
  for (const [term, label] of [
    ["TextInput trailing", "TextInput · trailing"],
    ["Dialog finalFocus", "Dialog · finalFocus"],
    ["NumberField max", "NumberField · max"],
    ["TableSortHead onSort", "TableSortHead · onSort"],
    ["CardAction", "Card"],
    ["CollapsibleIndicator", "Collapsible"],
    ["AccordionPanel", "Accordion"],
    ["PopoverClose", "Popover"],
    ["initials", "Avatar"],
    ["progressbar", "Progress"],
    ["scrollbarRef", "Scrollbars"],
  ]) {
    await field.fill(term);
    await expect(page.locator(".guide-result[data-highlighted] span")).toHaveText(label);
  }
});

test("the Card guide shows both compositions and keeps the task operable at phone width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await openPreview(page, "card");
  const preview = page.locator(".guide-preview");
  const card = preview.locator('[data-slot="card"]:visible');
  await expect(card.getByRole("heading", { level: 3 })).toHaveText("Website launch");
  await expect(card.getByRole("link", { name: "Open Relay" })).toHaveAttribute(
    "href",
    "/examples/relay",
  );
  const complete = card.getByRole("button", { name: "Complete task" });
  await complete.press("Space");
  await expect(complete).toHaveAttribute("aria-pressed", "true");
  await expect(card.getByRole("status")).toHaveText("6 of 6 tasks complete");
  await preview.getByRole("tab", { name: "Minimal" }).click();
  await expect(card).toHaveAttribute("data-size", "sm");
  await expect(card.getByRole("button")).toHaveCount(0);
  await preview.getByRole("tab", { name: "With actions" }).click();
  await expect(complete).toHaveAttribute("aria-pressed", "true");
  await complete.press("Enter");
  await expect(card.getByRole("status")).toHaveText("5 of 6 tasks complete");
  expect(await preview.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await scan(page);
});

test("component details support local appearance, size, disabled and pending states", async ({
  page,
}) => {
  await openPreview(page, "button");
  await page.getByRole("button", { name: /Preview appearance/ }).click();
  await page.getByRole("menuitem", { name: "Dark" }).click();
  await expect(page.locator(".guide-preview")).toHaveCSS("background-color", "rgb(12, 12, 12)");
  await page.locator("summary").click();
  const states = page.locator(".guide-states");
  await states.getByRole("radio", { name: "lg" }).click();
  await expect(states.locator("button[aria-busy=true]")).toBeDisabled();
  await expect(states.getByRole("button", { name: "Add", exact: true }).first()).toHaveCSS(
    "min-height",
    "52px",
  );
  await expect(page.locator("html")).not.toHaveAttribute("data-tact-theme", "dark");
  await scan(page);
});

test("state previews mount on demand and retain edits through collapse", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openPreview(page, "text-input");
  const states = page.locator(".guide-states");
  const toggle = states.locator("summary");
  await expect(states.locator("input")).toHaveCount(0);
  await toggle.press("Enter");
  const input = states.getByRole("textbox", { name: "Required" });
  await expect(states.getByLabel("Unavailable")).toBeDisabled();
  await expect(states.getByRole("alert")).toBeVisible();
  await input.fill("Folio");
  await expect(states.getByRole("alert")).toBeHidden();
  await toggle.click();
  await expect(input).toBeHidden();
  await toggle.click();
  await expect(input).toHaveValue("Folio");
  await input.clear();
  await expect(states.getByRole("alert")).toBeVisible();
  await scan(page);
});

test("a comparison opened before hydration becomes interactive once scripts arrive", async ({
  page,
}) => {
  const comparison = page.locator(".guide-states");
  await page.route("**/*.js", async (route) => {
    await page.locator(".guide-states[open]").waitFor();
    await route.continue();
  });
  await page.goto("/components/text-input", { waitUntil: "commit" });
  await comparison.locator("summary").click();
  await expect(comparison.getByRole("textbox", { name: "Required" })).toBeEditable();
});

test("custom CSS previews stay local across tabs, payment, undo and a portalled dialog", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/theming");
  const accent = page.getByLabel("Accent", { exact: true });
  await expect(accent).toBeEnabled();
  await accent.fill("#ffffff");
  await expect(page.locator(".theme-controls")).toContainText("#ffffff");
  const preview = page.locator(".theme-sample");
  await page.getByRole("radio", { name: "Dark" }).click();
  await page.getByRole("radio", { name: "Crisp" }).click();
  await page.getByRole("radio", { name: "Compact" }).click();
  await expect(preview).toHaveCSS("--tact-color-action-primary-background", "#ffffff");
  await page.getByRole("button", { name: "Preview list" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCSS("--tact-color-action-primary-background", "#ffffff");
  await expect(dialog).toHaveCSS("border-radius", "12px");
  await expect(dialog.getByRole("button", { name: "Done" })).toHaveCSS("min-height", "36px");
  await scan(page);
  await dialog.getByRole("button", { name: "Done" }).click();
  await page.getByRole("tab", { name: "Folio" }).click();
  await preview.getByRole("button", { name: "Log 5 min" }).click();
  await expect(preview.locator("output:visible")).toHaveText("15 min");
  await page.getByRole("tab", { name: "Ledger" }).click();
  await preview.getByRole("button", { name: "Mark as paid" }).click();
  await expect(preview.locator("output:visible")).toHaveText("₱0.00");
  await preview.getByRole("button", { name: "Undo payment" }).click();
  await expect(preview.locator("output:visible")).toHaveText("₱18,500.00");
  await page.getByRole("tab", { name: "Folio" }).click();
  await expect(preview.locator("output:visible")).toHaveText("15 min");
  await page.getByRole("button", { name: "Copy theme CSS" }).click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('data-tact-density="compact"');
  expect(text).toContain('data-tact-corners="crisp"');
  expect(text).toContain('.journal[data-tact-theme="dark"]');
  expect(text).toContain("--tact-color-action-primary-background: #ffffff");
  // Install under another class so the live preview cannot style the test samples.
  await page.addStyleTag({ content: text.replaceAll(".journal", ".exported") });
  await page.getByRole("radio", { name: "System", exact: true }).click();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(preview).toHaveCSS("color-scheme", colorScheme);
    const colors = await preview.evaluate((sample) => {
      function appearance(element: Element) {
        const style = getComputedStyle(element);
        return {
          scheme: style.colorScheme,
          color: style.color,
          background: style.backgroundColor,
          accent: style.getPropertyValue("--tact-color-action-primary-background"),
          ink: style.getPropertyValue("--tact-color-action-primary-foreground"),
          height: style.getPropertyValue("--tact-control-height"),
          radius: style.getPropertyValue("--tact-radius-md"),
        };
      }
      function exported(theme: string) {
        const section = document.createElement("section");
        section.className = "exported";
        section.dataset.tactTheme = theme;
        section.dataset.tactDensity = "compact";
        section.dataset.tactCorners = "crisp";
        document.body.append(section);
        const value = appearance(section);
        section.remove();
        return value;
      }
      return {
        sample: appearance(sample),
        light: exported("light"),
        dark: exported("dark"),
        system: exported("system"),
      };
    });
    expect(colors.light).toMatchObject({ scheme: "light", ink: "#ffffff" });
    expect(colors.light.accent).not.toBe("#ffffff");
    expect(colors.dark).toMatchObject({ scheme: "dark", ink: "#111111", accent: "#ffffff" });
    expect(colors.system).toEqual(colors[colorScheme]);
    expect(colors.system).toEqual(colors.sample);
  }
  await page.getByRole("button", { name: "Reset theme" }).click();
  await expect(preview).toHaveAttribute("data-tact-theme", "light");
  await expect(preview).toHaveAttribute("data-tact-density", "comfortable");
});

test("Relay's theme preview keeps task progress local and fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto("/docs/theming");
  const preview = page.locator(".theme-sample");
  const relay = preview.getByRole("tab", { name: "Relay" });
  await relay.click();
  const card = preview.locator(".tact-card");
  await expect(card.getByRole("heading", { name: "Website launch" })).toBeVisible();
  const task = card.getByRole("button", { name: "Complete task" });
  const progress = card.getByRole("progressbar", { name: "Tasks completed" });
  await expect(task).toHaveAccessibleDescription("Approve final copy");
  await expect(progress).toHaveAttribute("aria-valuetext", "5 of 6");
  await task.press("Space");
  await expect(progress).toHaveAttribute("aria-valuetext", "6 of 6");
  await preview.getByRole("tab", { name: "Controls" }).click();
  await page.getByRole("radio", { name: "Dark" }).click();
  await relay.click();
  await expect(task).toHaveAttribute("aria-pressed", "true");
  await task.click();
  await expect(progress).toHaveAttribute("aria-valuetext", "5 of 6");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await scan(page);
});

test("motion gallery compares gesture and transition with reduced motion", async ({ page }) => {
  await page.goto("/docs/motion");
  const marker = page.locator(".sample-track span");
  const ribbon = page.locator(".guide-preview [aria-hidden=true] > span[style*='left']");
  await expect(marker).toHaveCSS("transition-duration", "0.28s");
  await expect(ribbon).toHaveCSS("transition-duration", "0.5s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Move right" }).click();
  await expect(marker).toHaveCSS("transition-duration", "0s");
  await expect(ribbon).toHaveCSS("transition-duration", "0s");
  await expect(page.getByRole("button", { name: "Move left" })).toBeVisible();
});

test("machine-readable guides, exports, examples and tokens match the shipped reference", async ({
  request,
}) => {
  const response = await request.get("/tact-ui.json");
  expect(response.ok()).toBe(true);
  const catalog = await response.json();
  const index = await (await request.get("/llms.txt")).text();
  expect(catalog.version).toBe(pkg.version);
  expect(catalog.tokens).toEqual(tokens);
  expect(catalog.guidelines).toBe(readFileSync("DESIGN.md", "utf8"));
  expect(catalog.components).toHaveLength(allComponents.length);
  expect(catalog.icons).toHaveLength(68);
  expect(catalog.icons).toEqual(
    expect.arrayContaining(["FolderIcon", "SidebarIcon", "LayoutGridIcon", "LayoutListIcon"]),
  );
  expect(catalog.icons).toContain("AlertTriangleIcon");
  for (const item of catalog.components) {
    expect(allComponents).toContain(item.name);
    expect(item.example).toContain(`function ${item.name}Example()`);
    expect(item.props.length).toBeGreaterThan(0);
    expect(item.exports.length).toBeGreaterThan(0);
    expect(index).toContain(`[${item.name}](${item.href})`);
  }
});
