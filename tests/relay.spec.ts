import { expect, type Locator, type Page, test } from "@playwright/test";

const relay = "/examples/relay";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });

async function enter(page: Page) {
  await page.goto(relay);
  await button(page, "Sign in").press("Enter");
  await expect(page.getByRole("heading", { name: "Overview" })).toBeFocused();
}

test("Relay is linked from the introduction, example index, search and references", async ({ page }) => {
  for (const path of ["/", "/examples"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: /Relay.*Project management/ })).toHaveAttribute(
      "href",
      relay,
    );
    await expect(page.getByRole("link", { name: /Ledger.*Overview/ })).toHaveAttribute(
      "href",
      "/examples/dashboard",
    );
  }
  await button(page, "Search documentation").click();
  const input = page.getByRole("combobox", { name: "Search documentation" });
  await input.fill("Relay");
  await expect(page.getByRole("option", { name: /Relay/ })).toBeVisible();
  await input.press("Enter");
  await expect(page).toHaveURL(relay);
  await expect(button(page, "Sign in")).toBeVisible();
  expect(await (await page.request.get("/llms.txt")).text()).toContain(relay);
  const catalog = await (await page.request.get("/tact-ui.json")).json();
  expect(catalog.pages).toContainEqual({ href: relay, name: "Relay · Project management" });
});

test("one launch task updates every view, including the filtered lists and persistent Undo", async ({
  page,
}) => {
  await enter(page);
  const totals = page.locator(".relay-metrics .tact-metric-value");
  const progress = page.getByRole("progressbar");
  const undo = button(page, "Undo");
  await expect(totals).toHaveText(["3", "4", "11"]);
  await expect(progress).toHaveAttribute("aria-valuetext", "5 of 6");
  await link(page, "Due today 3").press("Enter");
  await expect(page.getByRole("checkbox")).toHaveCount(3);
  const task = page.getByRole("checkbox", { name: "Complete Approve final copy" });
  await task.press("Space");
  await expect(task).toHaveCount(0);
  await expect(page.locator("h1")).toBeFocused();
  await expect(undo).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(2);
  await link(page, "Overview").press("Enter");
  await expect(totals).toHaveText(["2", "3", "12"]);
  await link(page, "Active projects 3").press("Enter");
  await expect(page.getByRole("radio", { name: "Active" })).toBeChecked();
  await expect(page.locator(".tact-card")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(3);
  await expect(link(page, "Website launch")).toHaveCount(0);
  await page.getByRole("radio", { name: "Complete" }).press("Space");
  await expect(page.getByRole("listitem").filter({ hasText: "Website launch" })).toContainText("6 of 6");
  await link(page, "Overview").press("Enter");
  await link(page, "Tasks done 12").press("Enter");
  await expect(page.getByRole("checkbox")).toHaveCount(12);
  await expect(page.getByRole("checkbox", { name: "Reopen Approve final copy" })).toBeChecked();
  await page.reload();
  await expect(page.getByRole("checkbox")).toHaveCount(12);
  await expect(undo).toHaveCount(0);
  await page.getByRole("button", { name: /Account menu/ }).press("Enter");
  await expect(page.getByRole("menuitem", { name: "Undo last change" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("checkbox")).toHaveCount(11);
  await expect(page.locator("h1")).toBeFocused();
  await link(page, "Overview").press("Enter");
  await expect(totals).toHaveText(["3", "4", "11"]);
  await expect(progress).toHaveAttribute("aria-valuetext", "5 of 6");
  await expect(undo).toHaveCount(0);
});

test("the daily queue lets you switch tasks, finish a project and undo in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page);
  const card = page.locator(".tact-card");
  const project = card.locator('[data-slot="card-title"] h2').getByRole("link");
  const progress = card.getByRole("progressbar");
  const complete = card
    .locator('[data-slot="card-footer"]')
    .getByRole("button", { name: "Complete task" });
  await expect(card).toHaveCount(1);
  await expect(card).toHaveCSS("border-top-style", "solid");
  await expect(card).toHaveJSProperty("tabIndex", -1);
  await expect(card.locator(".relay-metrics, .relay-queue")).toHaveCount(0);
  await button(page, "Check print proof Brand refresh").press("Enter");
  await expect(complete).toBeFocused();
  await expect(project).toHaveAccessibleName("Brand refresh");
  await expect(progress).toHaveAttribute("aria-valuetext", "3 of 5");
  await button(page, "Approve final copy Website launch").press("Enter");
  await expect(complete).toBeFocused();
  await expect(project).toHaveAccessibleName("Website launch");
  await expect(progress).toHaveAttribute("aria-valuetext", "5 of 6");
  await page.keyboard.press("Space");
  await expect(complete).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".relay-metrics .tact-metric-value")).toHaveText(["2", "3", "12"]);
  await expect(progress).toHaveAttribute("aria-valuetext", "6 of 6");
  const task = card.getByRole("button", { name: "Approve final copy", exact: true });
  await expect(task).toBeVisible();
  await expect(page.getByText("Website launch is complete.")).toBeVisible();
  await expect(page.locator(".relay-progress span > span").last()).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await button(page, "Undo").press("Enter");
  await expect(complete).toBeFocused();
  await expect(complete).toHaveAttribute("aria-pressed", "false");
  await expect(progress).toHaveAttribute("aria-valuetext", "5 of 6");
  await expect(page.locator(".relay-metrics .tact-metric-value")).toHaveText(["3", "4", "11"]);
  await task.press("Enter");
  await expect(page.getByLabel("Task title")).toHaveValue("Approve final copy");
  await page.keyboard.press("Escape");
  await expect(task).toBeFocused();
  await complete.press("Space");
  await button(page, "Dismiss notification").click();
  await expect(button(page, "Undo")).toHaveCount(0);
  await expect(complete).toHaveAttribute("aria-pressed", "true");
  await project.press("Enter");
  await expect(card.locator('[data-slot="card-title"] h1')).toHaveText("Website launch");
  await expect(card).toHaveCSS("border-top-style", "solid");
  await expect(progress).toHaveAttribute("aria-valuetext", "6 of 6");
  await expect(card.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByRole("checkbox")).toHaveCount(6);
});

test("Back closes the current draft and restores the destination heading", async ({ page }) => {
  await enter(page);
  await link(page, "Tasks").click();
  await button(page, "Edit Approve final copy").click();
  await page.getByLabel("Task title").fill("Unsaved changes");
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("h1")).toHaveText("Overview");
  await expect(page.locator("h1")).toBeFocused();
  await page.goForward();
  await expect(button(page, "Edit Approve final copy")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

async function enterForToastTiming(page: Page) {
  await page.clock.install();
  await enter(page);
  // Keep sign-in and focus restoration live. Freeze virtual time before
  // the first toast so driver latency never consumes its five-second budget.
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 10000)));
}

test("Relay refreshes a task's five-second toast and preserves Undo after expiry", async ({ page }) => {
  await enterForToastTiming(page);
  const complete = button(page, "Complete task");
  const toast = page.getByRole("region", { name: "Notifications" }).getByRole("dialog");
  await complete.press("Space");
  await expect(toast).toContainText("Task completed.");
  await expect(toast.locator(".tact-toast-countdown")).toHaveCount(0);
  await page.clock.fastForward(3000);
  await complete.press("Space");
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText("Task reopened.");
  await page.clock.fastForward(2500);
  await expect(toast).toBeVisible();
  await link(page, "Project health").press("Enter");
  await expect(page.locator("h1")).toHaveText("Project health");
  await expect(page.locator(".tact-card")).toHaveCount(0);
  await toast.hover();
  await page.clock.fastForward(6000);
  await expect(toast).toBeVisible();
  await page.mouse.move(0, 0);
  await page.clock.fastForward(3000);
  await expect(toast).toHaveCount(0);
  await page.clock.resume();
  await expect(page.locator("h1")).toBeFocused();
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("menuitem", { name: "Undo last change" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Website launch" })).toContainText("6 of 6");
});

test("distinct changes stack with independent deadlines and only the latest can undo", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterForToastTiming(page);
  await button(page, "Complete task").press("Space");
  const messages = page.getByRole("region", { name: "Notifications" }).getByRole("dialog");
  await expect(messages).toHaveAccessibleDescription("Approve final copy");
  await page.clock.fastForward(3000);
  await link(page, "Projects").click();
  await button(page, "New project").click();
  await page.getByLabel("Project name").fill("Pilot launch");
  await button(page, "Create project").click();
  await expect(messages).toHaveCount(2);
  await expect(messages.first()).toHaveAccessibleDescription("Pilot launch");
  await expect(messages.first()).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
  await expect(messages.last().getByRole("button", { name: "Undo" })).toHaveCount(0);
  // At four seconds the original toast has one second left. Run the
  // intervening frames so the editor can release its modal backdrop.
  await page.clock.runFor(1000);
  await expect(page.locator(".tact-backdrop")).toHaveCount(0);
  await messages.first().hover();
  await page.clock.fastForward(6000);
  await expect(messages).toHaveCount(2);
  await page.mouse.move(0, 0);
  await page.clock.fastForward(1000);
  await expect(messages).toHaveCount(1);
  await expect(messages).toHaveAccessibleDescription("Pilot launch");
  await button(page, "Undo").click();
  await page.clock.resume();
  await expect(link(page, "Pilot launch")).toHaveCount(0);
  await expect(page.getByRole("listitem").filter({ hasText: "Website launch" })).toContainText("6 of 6");
});

test("long titles leave room for keyboard focus above Undo on small screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await enter(page);
  await button(page, "Open navigation").click();
  await link(page, "Tasks").click();
  await button(page, "Edit Approve final copy").click();
  await page
    .getByLabel("Task title")
    .fill("Review the final copy and send the updated press release to the marketing team");
  await button(page, "Save changes").click();
  await page.getByRole("checkbox").first().press("Space");
  const toast = page.getByRole("region", { name: "Notifications" }).getByRole("dialog");
  await expect(toast).toContainText("Task completed.");
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    await expect
      .poll(() =>
        toast.evaluate((el) => {
          const focused = document.activeElement;
          return (
            !!focused &&
            focused.closest("tr") !== null &&
            focused.getBoundingClientRect().bottom < el.getBoundingClientRect().top
          );
        }),
      )
      .toBe(true);
  }
});

test("sidebar rows keep their height and position while expanding", async ({ page }) => {
  await enter(page);
  const shell = page.locator(".relay-shell");
  await button(page, "Collapse sidebar").click();
  await shell.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));
  // Freeze the expansion at the state change, before a slow driver can miss it.
  await shell.evaluate((el) => {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      for (const animation of el.getAnimations()) {
        if (animation instanceof CSSTransition && animation.transitionProperty === "grid-template-columns")
          animation.pause();
      }
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-collapsed"] });
  });
  await button(page, "Expand sidebar").press("Enter");
  await expect(shell).toHaveAttribute("data-collapsed", "false");

  // Scrub the first frames, where labels used to wrap one letter per line.
  const frames = await shell.evaluate((el) => {
    const expansion = el
      .getAnimations()
      .find((a) => a instanceof CSSTransition && a.transitionProperty === "grid-template-columns");
    if (!expansion?.effect) throw new Error("Missing sidebar expansion");
    const duration = Number(expansion.effect.getComputedTiming().duration);
    const rows = el.querySelectorAll<HTMLElement>(
      ".relay-sidebar :is(.relay-nav a, .relay-reports-nav button, .relay-account)",
    );
    return [0, 0.05, 0.1, 0.5, 1].map((fraction) => {
      expansion.currentTime = duration * fraction;
      return Array.from(rows, (row) => [row.offsetTop, row.offsetHeight]);
    });
  });
  const expanded = frames.pop();
  expect(expanded).toHaveLength(8);
  for (const frame of frames) expect(frame).toEqual(expanded);
});

test("collapsed sidebar tooltips sit to the right on hover and keyboard focus", async ({ page }) => {
  async function expectRightOf(trigger: Locator, name: string) {
    const tip = page.getByRole("tooltip", { name, exact: true });
    await expect(tip).toBeVisible();
    const anchor = await trigger.boundingBox();
    const popup = await tip.boundingBox();
    const sidebar = await page.getByRole("complementary").boundingBox();
    if (!anchor || !popup || !sidebar) throw new Error("Missing tooltip, trigger or sidebar");
    expect(popup.x).toBeGreaterThan(sidebar.x + sidebar.width);
    expect(Math.abs(popup.y + popup.height / 2 - (anchor.y + anchor.height / 2))).toBeLessThan(2);
  }

  await enter(page);
  await button(page, "Collapse sidebar").press("Enter");
  const shell = page.locator(".relay-shell");
  await expect(shell).toHaveAttribute("data-collapsed", "true");
  await shell.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));
  await page.keyboard.press("Tab");
  const overview = link(page, "Overview");
  await expect(overview).toBeFocused();
  await expectRightOf(overview, "Overview");
  const expand = button(page, "Expand sidebar");
  await expand.hover();
  await expectRightOf(expand, "Expand sidebar");
});

test("collapsed navigation persists, stays keyboard accessible and supports appearance changes", async ({
  page,
}) => {
  await enter(page);
  await button(page, "Collapse sidebar").press("Enter");
  await expect(button(page, "Expand sidebar")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(link(page, "Overview")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(link(page, "Projects")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toHaveText("Projects");
  await page.reload();
  await expect(button(page, "Expand sidebar")).toBeVisible();
  const account = page.getByRole("button", { name: /Account menu/ });
  await account.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu).toHaveAttribute("data-side", "right");
  await expect(menu).toHaveAttribute("data-align", "end");
  await expect(page.getByRole("menuitem", { name: "Display settings" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("radio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-tact-theme", "dark");
  await page.keyboard.press("Escape");
  await expect(account).toBeFocused();
  await button(page, "Expand sidebar").press("Enter");
  await expect(page.getByText("Alex Reyes", { exact: true })).toBeVisible();
});

test("phone drawer restores focus on dismissal, follows navigation and signs out", async ({ page }) => {
  await enter(page);
  await button(page, "Collapse sidebar").click();
  await page.setViewportSize({ width: 320, height: 720 });
  const trigger = button(page, "Open navigation");
  await trigger.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Relay" });
  await expect(drawer.and(page.locator(":focus-within"))).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(drawer.and(page.locator(":focus-within"))).toBeVisible();
  await link(page, "Tasks").press("Enter");
  await expect(drawer).toBeHidden();
  await expect(page.locator("h1")).toHaveText("Tasks");
  await expect(page.locator("h1")).toBeFocused();
  await trigger.click();
  await page.getByRole("button", { name: /Account menu/ }).click();
  await expect(page.getByRole("menu")).toHaveAttribute("data-side", "top");
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(button(page, "Sign in")).toBeVisible();
  await expect(page.locator("h1")).toBeFocused();
  await expect(trigger).toBeHidden();
});

test("the daily queue identifies assignees and offers the next task only after saving", async ({
  page,
}) => {
  await enter(page);
  await page.evaluate(() =>
    sessionStorage.setItem(
      "tact.demo.relay",
      JSON.stringify({ mode: "slow", latency: "1500", previewLoads: false }),
    ),
  );
  await page.reload();
  const complete = button(page, "Complete task");
  const next = button(page, "Next task");
  const proof = button(page, "Check print proof Brand refresh");
  await expect(proof).toHaveAccessibleDescription("Show task · Mia Santos");
  await complete.press("Space");
  await expect(complete).toHaveAttribute("aria-busy", "true");
  const progress = page.getByRole("progressbar");
  await expect(progress).toHaveAttribute("aria-busy", "true");
  await expect(next).toHaveCount(0);
  await expect(page.getByText("Website launch is complete.")).toHaveCount(0);
  await expect(next).toBeVisible();
  await expect(progress).not.toHaveAttribute("aria-busy", "true");
  await next.press("Enter");
  await expect(complete).toBeFocused();
  await expect(complete).toHaveAccessibleDescription("Check print proof");
  await expect(proof).toHaveAttribute("aria-pressed", "true");
  await expect(next).toHaveCount(0);
  await expect(button(page, "Check print proof")).toHaveAccessibleDescription("Edit task");
});

test("an empty workspace guides the first project and task without claiming work is done", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("tact.demo.relay", JSON.stringify({ sandbox: true, previewLoads: false })),
  );
  await page.goto(relay);
  await button(page, "Sign in").click();
  await expect(page.locator("h1")).toHaveText("No projects yet");
  await button(page, "New project").press("Enter");
  await page.getByLabel("Project name").fill("First week");
  await button(page, "Create project").click();
  await expect(page.getByRole("heading", { name: "No tasks yet" })).toBeVisible();
  await expect(page.getByText("All tasks complete")).toHaveCount(0);
  await button(page, "New task").press("Enter");
  await page.getByLabel("Task title").fill("Welcome the team");
  await button(page, "Create task").click();
  await expect(button(page, "New task")).toBeFocused();
  await expect(button(page, "Complete task")).toHaveAccessibleDescription("Welcome the team");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "0 of 1");
});
