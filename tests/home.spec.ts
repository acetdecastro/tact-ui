import { expect, test } from "@playwright/test";
import { allComponents, examples, slug } from "../apps/showcase/docs/routes";
import pkg from "../package.json" with { type: "json" };
import { openGuide } from "./preview";

test("the introduction connects the library, five examples and their component guides", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Get started" })).toHaveAttribute(
    "href",
    "/docs/getting-started",
  );
  const gallery = main.getByRole("link", { name: `Browse ${allComponents.length} components` });
  await expect(gallery).toHaveAttribute("href", "/components");
  for (const [route, brand, type] of examples) {
    await expect(main.getByRole("link", { name: `${brand} · ${type}` })).toHaveAttribute(
      "href",
      `/examples/${route}`,
    );
  }
  await page.getByRole("navigation", { name: "Documentation" }).getByText("Examples").click();
  await expect(page).toHaveURL(/\/examples$/);
  const guides = main.locator('a[href^="/components/"]');
  await expect(guides).toHaveCount(9);
  for (const guide of await guides.all()) {
    const name = await guide.innerText();
    expect(allComponents).toContain(name);
    await expect(guide).toHaveAttribute("href", `/components/${slug(name)}`);
  }
  await main.getByRole("link", { name: "LineChart" }).click();
  await expect(main.locator("h1")).toHaveText("LineChart");
});

test("the book, payment chart and task work independently without changing the full demos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await openGuide(page, "/");
  const folio = page.getByRole("region", { name: "Folio" });
  const slider = folio.getByRole("slider");
  await expect(slider).toHaveValue("24");
  await slider.press("End");
  await expect(folio).toContainText("Goal reached");
  await slider.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuetext", "29 of 30 minutes");
  await expect(folio).toContainText("29 min");

  const ledger = page.getByRole("region", { name: "Ledger" });
  await expect(ledger).toContainText("₱527,500.00");
  const january = ledger.getByRole("button", { name: "Jan · ₱126,000.00" });
  await ledger.getByRole("button", { name: /Aug/ }).press("End");
  await expect(january).toBeFocused();
  await january.press("Space");
  await expect(ledger.getByRole("status")).toHaveText("Jan · ₱126,000.00");
  await january.press("Escape");
  await expect(january).toHaveAttribute("aria-pressed", "false");

  const relay = page.getByRole("region", { name: "Relay" });
  const checkbox = relay.getByRole("checkbox", { name: "Approve final copy" });
  await checkbox.press("Space");
  await expect(relay.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "6 of 6");
  await expect(relay.getByRole("status")).toHaveText("6 of 6 tasks complete");
  await expect(slider).toHaveValue("29");
  await page.reload();
  await expect(slider).toHaveValue("24");
  await expect(checkbox).not.toBeChecked();
  await expect(relay.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "5 of 6");
});

test("GitHub installs and the first component are copyable at phone width", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 320, height: 780 });
  await openGuide(page, "/");
  const react = page.getByRole("button", { name: "React and agent skill", exact: true });
  await expect(react).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "SwiftUI and agent skill" }).press("Enter");
  await page.getByRole("button", { name: "Agent skill only" }).press("Space");
  await expect(react).toHaveAttribute("aria-expanded", "true");
  await page.getByText("View source", { exact: true }).click();
  const cli = `npx --yes github:acetdecastro/tact-ui#cli-v${pkg.version}`;
  const index = await (await page.request.get("/llms.txt")).text();
  for (const [label, command] of [
    ["Copy React install command", `${cli} init --skill`],
    ["Copy SwiftUI install command", `${cli} init --platform swift --skill`],
    ["Copy skill install command", `${cli} skill install`],
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(command);
    expect(index).toContain(`\`${command}\``);
  }
  for (const [label, text] of [
    ["Copy style imports", "@tact-ui/react/styles.css"],
    ["Copy code", "export function SaveBook()"],
  ]) {
    const copy = page.getByRole("button", { name: label, exact: true });
    await copy.click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain(text);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the introduction reflows when the page is enlarged to 200%", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.documentElement.style.zoom = "2";
  });
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Search with Command/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});
