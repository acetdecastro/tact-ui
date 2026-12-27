import { expect, type Page, test } from "@playwright/test";

const relay = "/examples/relay";
const report = (id: string) => `${relay}?view=reports&report=${id}`;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const navigation = (page: Page) => page.getByRole("navigation", { name: "Relay" });

async function signIn(page: Page, path = relay) {
  await page.goto(path);
  await button(page, "Sign in").press("Enter");
}

test("Reports opens a saved link after sign-in and tracks the active child through history", async ({
  page,
}) => {
  await signIn(page, report("workload"));
  const reports = navigation(page).getByRole("button", { name: "Reports" });
  const workload = navigation(page).getByRole("link", { name: "Team workload" });
  const health = navigation(page).getByRole("link", { name: "Project health" });
  await expect(page.getByRole("heading", { level: 1, name: "Team workload" })).toBeFocused();
  await expect(reports).toHaveAttribute("aria-expanded", "true");
  await expect(workload).toHaveAttribute("aria-current", "page");
  await reports.press("Space");
  await expect(reports).toHaveAttribute("aria-expanded", "false");
  await expect(workload).toBeHidden();
  await expect(page).toHaveURL(report("workload"));
  await reports.press("Enter");
  await expect(health).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(health).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(report("health"));
  await expect(page.getByRole("heading", { level: 1, name: "Project health" })).toBeFocused();
  await expect(health).toHaveAttribute("aria-current", "page");
  await expect(workload).not.toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(page).toHaveURL(report("workload"));
  await expect(page.getByRole("heading", { level: 1, name: "Team workload" })).toBeFocused();
  await expect(workload).toHaveAttribute("aria-current", "page");
});

test("collapsed Reports opens a keyboard menu to the right without expanding the sidebar", async ({
  page,
}) => {
  await signIn(page);
  await button(page, "Collapse sidebar").press("Enter");
  const reports = button(page, "Reports");
  await reports.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu).toHaveAttribute("data-side", "right");
  await expect(menu.getByRole("menuitem")).toHaveText(["Project health", "Team workload", "Deadlines"]);
  await page.keyboard.press("Escape");
  await expect(reports).toBeFocused();
  await reports.press("Enter");
  await expect(menu.getByRole("menuitem", { name: "Project health" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(menu.getByRole("menuitem", { name: "Deadlines" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(report("deadlines"));
  await expect(page.getByRole("heading", { level: 1, name: "Deadlines" })).toBeVisible();
  await expect(button(page, "Expand sidebar")).toBeVisible();
});

test("a nested report closes the phone drawer and moves focus to its heading", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await signIn(page);
  const open = button(page, "Open navigation");
  await open.click();
  const drawer = page.getByRole("dialog", { name: "Relay" });
  const reports = drawer.getByRole("button", { name: "Reports" });
  const workload = drawer.getByRole("link", { name: "Team workload" });
  await reports.click();
  await expect(workload).toBeHidden();
  await reports.click();
  await workload.click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(report("workload"));
  await expect(page.getByRole("heading", { level: 1, name: "Team workload" })).toBeFocused();
  await open.click();
  await expect(workload).toHaveAttribute("aria-current", "page");
});

test("Reports stays folded across views and its compact menu takes over from the tooltip", async ({
  page,
}) => {
  await signIn(page);
  const reports = button(page, "Reports");
  await reports.click();
  await navigation(page).getByRole("link", { name: "Projects" }).click();
  await expect(page.locator("h1")).toHaveText("Projects");
  await page.reload();
  await expect(reports).toHaveAttribute("aria-expanded", "false");
  await button(page, "Collapse sidebar").click();
  await reports.hover();
  await expect(page.getByRole("tooltip", { name: "Reports" })).toBeVisible();
  await reports.click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await menu.hover();
  await reports.hover();
  await expect(reports).toHaveAttribute("data-trigger-disabled", "");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await menu.getByRole("menuitem", { name: "Team workload" }).click();
  await expect(page.locator("h1")).toHaveText("Team workload");
  await button(page, "Expand sidebar").click();
  await expect(navigation(page).getByRole("link", { name: "Team workload" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("completing work updates every report and Undo restores the linked tasks", async ({ page }) => {
  await signIn(page, report("deadlines"));
  const totals = page.locator(".relay-metrics .tact-metric-value");
  const row = (label: string) => page.getByRole("row").filter({ hasText: label });
  const link = (name: string) => page.getByRole("link", { name, exact: true });
  await expect(totals).toHaveText(["1", "3", "4"]);
  await page.getByRole("checkbox", { name: "Complete Approve final copy" }).click();
  await expect(totals).toHaveText(["1", "2", "4"]);
  await link("Project health").click();
  await expect(totals).toHaveText(["3", "1", "12"]);
  await expect(row("Website launch")).toContainText("6 of 6");
  await link("Website launch").click();
  await expect(page.locator("h1")).toHaveText("Website launch");
  await link("Team workload").click();
  await expect(totals).toHaveText(["8", "2", "2"]);
  await expect(row("Alex Reyes")).toContainText("2 open");
  await button(page, "Undo").click();
  await expect(totals).toHaveText(["9", "3", "2"]);
  await expect(row("Alex Reyes")).toContainText("3 open");
  await link("Alex Reyes").click();
  await expect(page.getByRole("checkbox")).toHaveCount(3);
  await expect(page.getByRole("checkbox", { name: "Complete Approve final copy" })).toBeVisible();
  await page.goBack();
  await link("Unassigned 2").click();
  await expect(page.getByRole("checkbox")).toHaveCount(2);
  await expect(page.getByRole("combobox", { name: "Assignee" })).toHaveText("Unassigned");
});

test("adjacent hovered and current reports keep the primary navigation gap", async ({ page }) => {
  await signIn(page, report("workload"));
  const nav = navigation(page);
  const current = nav.getByRole("link", { name: "Team workload" });
  await expect(current).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Project health" }).hover();
  const gaps = await nav.evaluate((element) => {
    const rows = Array.from(element.querySelectorAll("a"), (link) => link.getBoundingClientRect());
    return rows.slice(1).map((row, index) => row.top - rows[index].bottom);
  });
  expect(gaps[0]).toBeGreaterThan(0);
  expect(gaps.slice(-2)).toEqual([gaps[0], gaps[0]]);
});
