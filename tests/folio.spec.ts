import { expect, type Page, test } from "@playwright/test";

const reader = "/examples/reader";
const marketing = "/examples/marketing";
const progress = (page: Page) => page.getByRole("progressbar", { name: "Daily reading" });
const ribbon = (page: Page) => progress(page).locator("[style*='left']");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
  const errors = (await page.consoleMessages())
    .filter((message) => message.type() === "error")
    .map((message) => message.text());
  expect(errors).toEqual([]);
});

test("skip navigation reaches the main action, with visible focus trapped in the dialog", async ({
  page,
}) => {
  await page.goto(reader);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const log = button(page, "Log reading");
  await expect(log).toBeFocused();
  await expect(log).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Log reading" });
  await expect(dialog).toBeVisible();
  for (const key of ["Tab", "Tab", "Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await expect(dialog.locator(":focus-visible")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(log).toBeFocused();
});

test("invalid logs announce errors, a valid session completes the goal and undo reverses it", async ({
  page,
}) => {
  await page.goto(reader);
  await expect(progress(page)).toHaveAttribute("aria-valuetext", "24 of 30 minutes");
  await expect(ribbon(page)).toHaveAttribute("style", /left:\s*80%/);
  await button(page, "Log reading").click();
  const dialog = page.getByRole("dialog");
  const title = dialog.getByLabel("Book title");
  const minutes = dialog.getByLabel("Minutes");
  await title.fill("  ");
  await minutes.fill("0");
  await button(page, "Save session").click();
  await expect(dialog.getByRole("alert")).toHaveCount(2);
  await expect(title).toHaveAttribute("aria-invalid", "true");
  await expect(minutes).toHaveAccessibleDescription(/whole number/);
  await title.fill("New book");
  await minutes.fill("6");
  await button(page, "Save session").click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(/Goal reached/)).toBeVisible();
  await expect(progress(page)).toHaveAttribute("aria-valuenow", "30");
  await expect(page.getByRole("status")).toContainText("6 min logged");
  await expect(page.getByRole("listitem").first()).toContainText("New book");
  await expect(ribbon(page)).not.toHaveAttribute("style", /left:\s*80%/);
  await button(page, "Undo").click();
  await expect(progress(page)).toHaveAttribute("aria-valuenow", "24");
  await expect(page.getByText("New book")).toHaveCount(0);
  await expect(ribbon(page)).toHaveAttribute("style", /left:\s*80%/);
});

test("the corrected reading form fades with its backdrop without jumping on save", async ({ page }) => {
  await page.goto(reader);
  const log = button(page, "Log reading");
  await log.click();
  const dialog = page.getByRole("dialog");
  const minutes = dialog.getByLabel("Minutes");
  await minutes.fill("2323");
  await button(page, "Save session").click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await minutes.fill("11");
  await expect(dialog).toHaveCSS("transition-duration", "0.18s");
  await expect(page.locator(".tact-backdrop")).toHaveCSS("opacity", "1");

  // Read the exit animations as they start, before Base UI removes the portal.
  const exit = await dialog.evaluateHandle((panel: HTMLElement) => {
    const backdrop = document.querySelector(".tact-backdrop");
    if (!backdrop) throw new Error("Missing dialog backdrop");
    const height = panel.offsetHeight;
    const fade = (element: Element) =>
      element
        .getAnimations()
        .find(
          (animation) =>
            animation instanceof CSSTransition && animation.transitionProperty === "opacity",
        )
        ?.effect?.getTiming().duration;
    const result = {};
    const observer = new MutationObserver(() => {
      observer.disconnect();
      Object.assign(result, {
        panel: fade(panel),
        backdrop: fade(backdrop),
        inert: panel.inert,
        heightChange: panel.offsetHeight - height,
      });
    });
    observer.observe(panel, { attributeFilter: ["data-ending-style"] });
    return result;
  });
  await button(page, "Save session").click();
  await expect(page.locator(".tact-dialog")).toHaveCount(0);
  expect(await exit.jsonValue()).toEqual({ panel: 120, backdrop: 120, inert: true, heightChange: 0 });
  await expect(page.getByRole("heading", { name: "35 min" })).toBeVisible();
  await expect(log).toBeFocused();
  await log.click();
  await expect(minutes).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("settings recalculate progress and respect reduced motion and persisted appearance", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto(reader);
  await button(page, "Settings").click();
  await button(page, "Dark").click();
  await expect(button(page, "Dark")).toHaveAttribute("aria-pressed", "true");
  const goal = page.getByLabel("Daily goal in minutes");
  await goal.fill("1441");
  await button(page, "Save goal").click();
  await expect(goal).toHaveAttribute("aria-invalid", "true");
  await goal.fill("48");
  await button(page, "Save goal").click();
  await expect(progress(page)).toHaveAttribute("aria-valuetext", "24 of 48 minutes");
  await expect(ribbon(page)).toHaveAttribute("style", /left:\s*50%/);
  await expect(ribbon(page)).toHaveCSS("transition-duration", "0s");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-tact-theme", "dark");
});

test("history supports removing all sessions, recovering a deletion and starting again", async ({
  page,
}) => {
  await page.goto(reader);
  await button(page, "View all").click();
  await expect(button(page, "History")).toHaveAttribute("aria-current", "page");
  const remove = page.getByRole("button", { name: /^Remove .+ session$/ });
  await expect(remove).toHaveCount(3);
  for (let n = 0; n < 3; n++) await remove.first().click();
  await expect(page.getByRole("heading", { name: "No reading sessions" })).toBeVisible();
  await button(page, "Undo").click();
  await expect(remove).toHaveCount(1);
  await remove.click();
  await button(page, "Back to Today").click();
  await expect(progress(page)).toHaveAttribute("aria-valuenow", "0");
  await button(page, "Log reading").click();
  await page.getByLabel("Minutes").fill("10");
  await button(page, "Save session").click();
  await expect(progress(page)).toHaveAttribute("aria-valuenow", "10");
  await expect(page.getByRole("listitem")).toHaveCount(1);
});

test.describe("on a small touch screen", () => {
  test.use({ viewport: { width: 320, height: 720 }, hasTouch: true });
  test("long titles and authors fit in Today and History", async ({ page }) => {
    await page.goto(reader);
    await button(page, "Log reading").tap();
    const title = "A".repeat(150);
    await page.getByLabel("Book title").fill(title);
    await page.getByLabel("Author (optional)").fill("B".repeat(100));
    await page.getByLabel("Minutes").fill("14");
    await button(page, "Save session").tap();
    const book = page.getByRole("heading", { name: title });
    await expect(book).toBeVisible();
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    await expect.poll(fits).toBe(true);
    await button(page, "History").tap();
    await expect(page.getByRole("listitem")).toHaveCount(4);
    await expect(book).toBeVisible();
    await expect.poll(fits).toBe(true);
    await page.getByRole("button", { name: `Remove ${title} session` }).tap();
    await expect(book).toHaveCount(0);
    await button(page, "Today").tap();
    await expect(progress(page)).toHaveAttribute("aria-valuenow", "24");
  });
});

test("marketing explains the product, previews progress and opens the reader", async ({ page }) => {
  await page.goto(marketing);
  await button(page, "How it works").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".tact-dialog")).toHaveCount(0);
  await expect(button(page, "How it works")).toBeFocused();
  const preview = page.getByRole("slider", { name: "Reading progress preview" });
  await expect(preview).toHaveAttribute("aria-valuetext", "24 of 30 minutes");
  await preview.press("ArrowLeft");
  await expect(preview).toHaveAttribute("aria-valuetext", "23 of 30 minutes");
  for (const name of ["Try Folio", "Open app"]) {
    const link = page.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", reader);
    await link.click();
    await expect(page).toHaveURL(/\/examples\/reader$/);
    await expect(progress(page)).toHaveAttribute("aria-valuenow", "24");
    await page.getByRole("link", { name: "Folio home" }).click();
    await expect(page).toHaveURL(/\/examples\/marketing$/);
  }
});
