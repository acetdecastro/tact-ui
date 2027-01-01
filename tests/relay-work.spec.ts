import { expect, type Page, test } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });
async function choose(page: Page, name: string, label: string) {
  const field = page.getByRole("combobox", { name, exact: true });
  await field.click();
  await page.getByRole("option", { name: label, exact: true }).click();
  await expect(field).toHaveText(label);
  await expect(field).toBeFocused();
}

async function start(page: Page, view: string) {
  await page.goto(`/examples/relay?view=${view.toLowerCase()}`);
  await button(page, "Sign in").click();
  await expect(page.getByRole("heading", { level: 1, name: view })).toBeVisible();
}

test("project cards preserve filters and navigation until sign-out", async ({ page }) => {
  await start(page, "Projects");
  const view = page.getByRole("radiogroup", { name: "Project view" });
  const list = view.getByRole("radio", { name: "List" });
  const cards = view.getByRole("radio", { name: "Cards" });
  const active = page.getByRole("radio", { name: "Active", exact: true });
  const projects = page.locator("main .tact-card");
  await expect(list).toBeChecked();
  await expect(projects).toHaveCount(0);
  await page.getByRole("radio", { name: "No tasks" }).click();
  const empty = page.getByRole("heading", { name: "No matching projects" });
  await expect(empty).toBeVisible();
  await list.press("ArrowRight");
  await expect(cards).toBeChecked();
  await expect(empty).toBeVisible();
  await active.click();
  await expect(projects).toHaveCount(4);
  const launch = projects.filter({ has: link(page, "Website launch") });
  await expect(launch.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "5 of 6");
  const edit = launch.getByRole("button", { name: "Edit Website launch" });
  await edit.press("Enter");
  await expect(page.getByLabel("Project name")).toHaveValue("Website launch");
  await button(page, "Cancel").click();
  await expect(edit).toBeFocused();
  await launch.getByRole("heading", { level: 2 }).getByRole("link").press("Enter");
  await link(page, "Back to projects").click();
  await expect(active).toBeChecked();
  await expect(cards).toBeChecked();
  await list.click();
  await expect(projects).toHaveCount(0);
  await expect(link(page, "Website launch")).toBeVisible();
  await cards.click();
  await expect(launch).toBeVisible();
  await page.reload();
  await expect(cards).toBeChecked();
  await expect(launch).toBeVisible();
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await button(page, "Sign in").click();
  await link(page, "Projects").click();
  await expect(list).toBeChecked();
  await expect(projects).toHaveCount(0);
});

test("projects validate names and keep the list filter when leaving a detail view", async ({ page }) => {
  await start(page, "Projects");
  await expect(page.getByRole("radio", { name: "All", exact: true })).toBeChecked();
  const create = button(page, "New project");
  await create.press("Enter");
  const name = page.getByLabel("Project name");
  await expect(name).toBeFocused();
  await name.fill("   ");
  await button(page, "Create project").press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Enter a project name.");
  await expect(name).toBeFocused();
  await name.fill("website launch");
  await name.press("Enter");
  await expect(page.getByRole("alert")).toContainText("already has this name");
  await name.fill("Autumn campaign");
  await page.getByLabel("Description (optional)").fill("Plan the editorial calendar.");
  await button(page, "Create project").press("Enter");
  await expect(create).toBeFocused();
  const empty = page.getByRole("radio", { name: "No tasks" });
  await empty.click();
  await expect(link(page, "Website launch")).toBeHidden();
  await link(page, "Autumn campaign").press("Enter");
  const summary = page.locator(".tact-card");
  const edit = summary
    .locator('[data-slot="card-action"]')
    .getByRole("button", { name: "Edit project" });
  await expect(page.getByRole("heading", { name: "No tasks" })).toBeVisible();
  const description = summary.getByText("Plan the editorial calendar.");
  await expect(description).toBeVisible();
  const heading = summary.getByRole("heading", { level: 1 });
  const titleBox = await heading.boundingBox();
  const descriptionBox = await description.boundingBox();
  if (!titleBox || !descriptionBox) throw new Error("Missing project summary");
  expect(descriptionBox.y).toBeGreaterThanOrEqual(titleBox.y + titleBox.height);
  await edit.click();
  await name.fill("Autumn issue");
  await button(page, "Save changes").click();
  await expect(summary.getByRole("heading", { level: 1, name: "Autumn issue" })).toBeVisible();
  await expect(edit).toBeFocused();
  await link(page, "Back to projects").click();
  await expect(empty).toBeChecked();
  await expect(link(page, "Autumn issue")).toBeVisible();
  await button(page, "Undo").press("Enter");
  await expect(link(page, "Autumn campaign")).toBeVisible();
});

test("adding a task activates an empty project, then completion, Undo and reopening agree", async ({
  page,
}) => {
  await start(page, "Projects");
  await button(page, "New project").click();
  await page.getByLabel("Project name").fill("Field notes");
  await button(page, "Create project").click();
  await link(page, "Field notes").click();
  const summary = page.locator(".tact-card");
  const empty = page.getByRole("heading", { name: "No tasks" });
  await expect(summary.locator('[data-slot="card-title"] h1')).toHaveText("Field notes");
  await expect(summary).toHaveCount(1);
  await expect(summary.getByRole("button", { name: "Edit project" })).toBeVisible();
  await expect(summary).not.toContainText("0 of 0");
  await expect(summary.getByRole("progressbar")).toHaveCount(0);
  await expect(empty).toBeVisible();
  await expect(summary.getByRole("heading", { name: "No tasks" })).toHaveCount(0);
  await expect(summary.getByRole("button", { name: "New task" })).toHaveCount(0);
  await button(page, "New task").click();
  const dialog = page.getByRole("dialog", { name: "New task" });
  await expect(dialog.getByRole("combobox", { name: "Project" })).toHaveValue("Field notes");
  await expect(page.getByLabel("Task title")).toBeFocused();
  await button(page, "Create task").press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Enter a task title.");
  const title = "Sort interviews";
  await page.getByLabel("Task title").fill(title);
  await choose(page, "Assignee", "Unassigned");
  await page.getByLabel("Due date").clear();
  await choose(page, "Status", "In progress");
  await button(page, "Create task").click();
  const row = page.getByRole("row").filter({ hasText: title });
  await expect(row).toContainText("Unassigned");
  await expect(empty).toHaveCount(0);
  await expect(summary.getByRole("row")).toHaveCount(0);
  await expect(row).toContainText("No date");
  await expect(row).toContainText("In progress");
  const progress = summary.getByRole("progressbar");
  await expect(progress).toHaveAttribute("aria-valuetext", "0 of 1");
  const complete = row.getByRole("checkbox", { name: "Complete Sort interviews" });
  await complete.press("Space");
  await expect(progress).toHaveAttribute("aria-valuetext", "1 of 1");
  await expect(page.getByText("Complete", { exact: true })).toBeVisible();
  await button(page, "Undo").press("Enter");
  await expect(complete).toBeFocused();
  await expect(row).toContainText("In progress");
  await complete.press("Space");
  await row.getByRole("checkbox", { name: "Reopen Sort interviews" }).press("Space");
  await expect(progress).toHaveAttribute("aria-valuetext", "0 of 1");
  await expect(row).toContainText("To do");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Field notes" })).toBeVisible();
  await expect(row).toBeVisible();
});

test("all four filters survive editing, moving, and undoing a task", async ({ page }) => {
  await start(page, "Tasks");
  await expect(page.getByRole("combobox")).toHaveText([
    "All projects",
    "All assignees",
    "All dates",
    "All statuses",
  ]);
  await choose(page, "Project", "Website launch");
  await choose(page, "Assignee", "Alex Reyes (you)");
  await choose(page, "Due date", "Today");
  await choose(page, "Status", "Open");
  const url = page.url();
  const edit = button(page, "Edit Approve final copy");
  await edit.press("Enter");
  const title = page.getByLabel("Task title");
  await expect(title).toBeFocused();
  await title.fill("Proofread the final copy");
  const dialog = page.getByRole("dialog", { name: "Edit task" });
  const project = dialog.getByRole("combobox", { name: "Project" });
  const submittedProject = () =>
    dialog.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).get("project"));
  await expect(project).toHaveValue("Website launch");
  expect(await submittedProject()).toBe("launch");
  await project.fill("Brand");
  await project.press("ArrowDown");
  await project.press("Enter");
  await expect(project).toHaveValue("Brand refresh");
  expect(await submittedProject()).toBe("brand");
  await choose(page, "Assignee", "Theo Tan");
  await dialog.getByLabel("Due date").fill("2027-05-17");
  await button(page, "Save changes").press("Enter");
  await expect(page.getByRole("heading", { name: "No matching tasks" })).toBeVisible();
  await expect(page.locator("h1")).toBeFocused();
  await expect(page).toHaveURL(url);
  await button(page, "Undo").press("Enter");
  await expect(edit).toBeFocused();
  const checkbox = page.getByRole("checkbox", { name: "Complete Approve final copy" });
  await checkbox.press("Space");
  await expect(edit).toBeHidden();
  await expect(page.locator("h1")).toBeFocused();
  await button(page, "Undo").press("Enter");
  await expect(checkbox).toBeFocused();
  await button(page, "Reset filters").click();
  await expect(page.getByRole("checkbox")).toHaveCount(20);
  await edit.click();
  await button(page, "Show projects").click();
  await page.getByRole("option", { name: "Brand refresh" }).click();
  await choose(page, "Assignee", "Theo Tan");
  await button(page, "Choose date").click();
  await page.getByRole("dialog", { name: "Choose date" }).getByText("17", { exact: true }).click();
  await expect(dialog.getByLabel("Due date")).toHaveValue("2027-05-17");
  await button(page, "Save changes").click();
  const row = page.getByRole("row").filter({ hasText: "Approve final copy" });
  await expect(row).toContainText("Theo Tan");
  await expect(row).toContainText("Tomorrow");
  await expect(row).toContainText("Brand refresh");
  await link(page, "Projects").click();
  const launch = page.getByRole("listitem").filter({ hasText: "Website launch" });
  const brand = page.getByRole("listitem").filter({ hasText: "Brand refresh" });
  await expect(launch).toContainText("5 of 5");
  await expect(launch).toContainText("Complete");
  await expect(brand).toContainText("3 of 6");
  await button(page, "Undo").click();
  await expect(launch).toContainText("5 of 6");
  await expect(brand).toContainText("3 of 5");
});

test.describe("Relay on a small phone", () => {
  test.use({ viewport: { width: 320, height: 720 }, hasTouch: true, colorScheme: "dark" });

  test("long project names keep the summary and Edit action together", async ({ page }) => {
    await start(page, "Projects");
    await link(page, "Website launch").tap();
    const summary = page.locator(".tact-card");
    const edit = button(page, "Edit project");
    await edit.tap();
    const name = "A".repeat(72);
    await page.getByLabel("Project name").fill(name);
    await button(page, "Save changes").tap();
    await expect(summary.getByRole("heading", { name })).toBeVisible();
    const description = await summary
      .getByText("Publish the new studio site and portfolio.")
      .boundingBox();
    const action = await edit.boundingBox();
    if (!description || !action) throw new Error("Missing project description or Edit action");
    expect(action.y).toBeGreaterThanOrEqual(description.y + description.height);
    expect(await summary.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await edit.tap();
    await expect(page.getByLabel("Project name")).toHaveValue(name);
    await button(page, "Cancel").tap();
    await link(page, "Back to projects").tap();
    await page.getByRole("radio", { name: "Cards" }).tap();
    const card = page.locator(".tact-card").filter({ has: link(page, name) });
    await expect(card.getByRole("button", { name: `Edit ${name}` })).toBeVisible();
    expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("long task titles, editing and Undo stay within reach", async ({ page }) => {
    await start(page, "Tasks");
    const title = "A".repeat(120);
    const create = button(page, "New task");
    await create.tap();
    await page.getByLabel("Task title").fill(title);
    await button(page, "Create task").tap();
    await expect(button(page, "Undo")).toBeInViewport();
    const edit = button(page, `Edit ${title}`);
    await expect(edit).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await edit.tap();
    await expect(page.getByLabel("Task title")).toHaveValue(title);
    await page.getByLabel("Task title").fill("Discard this draft");
    await button(page, "Cancel").tap();
    await expect(button(page, "Keep editing")).toBeVisible();
    await button(page, "Discard").tap();
    await expect(edit).toBeVisible();
    await button(page, "Undo").tap();
    await expect(edit).toBeHidden();
    await expect(create).toBeFocused();
  });
});

test("task search and sort survive switching to stacked rows", async ({ page }) => {
  await start(page, "Tasks");
  const search = page.getByRole("searchbox", { name: "Search tasks" });
  await search.fill("website launch");
  await expect(page.getByRole("checkbox")).toHaveCount(6);
  await search.fill("approve final");
  await expect(page.getByRole("checkbox")).toHaveCount(1);
  await search.fill("");
  await button(page, "Due date").press("Enter");
  const rows = page.locator(".relay-tasks tbody tr");
  await expect(rows.last()).toContainText("No date");
  await page.setViewportSize({ width: 320, height: 720 });
  await expect(button(page, "Due date")).toHaveCount(0);
  await button(page, "Filters and sort").press("Enter");
  await expect(page.getByRole("combobox", { name: "Sort tasks" })).toHaveText("Earliest due first");
  await choose(page, "Sort tasks", "Latest due first");
  await button(page, "Apply").press("Enter");
  await expect(button(page, "Filters and sort")).toBeFocused();
  await expect(rows.last()).toContainText("No date");
  await page.setViewportSize({ width: 1440, height: 900 });
  // The desktop headers mount after ResizeObserver switches out of stacked mode.
  await expect(page.locator('.relay-tasks th[data-column="Due date"]')).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  await button(page, "Task").press("Enter");
  await expect(page.locator('.relay-tasks th[data-column="Task"]')).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
});

test("phone task filters apply together and cancel without changing the list", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await start(page, "Tasks");
  const trigger = button(page, "Filters and sort");
  const sheet = page.getByRole("dialog", { name: "Filters and sort" });
  const rows = page.locator(".relay-tasks tbody tr");
  await expect(rows.first()).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await trigger.click();
  await expect(sheet).toBeVisible();
  await expect
    .poll(async () => sheet.evaluate((el) => Math.round(el.getBoundingClientRect().bottom)))
    .toBe(568);
  await choose(page, "Due date", "Today");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(rows).toHaveCount(20);
  await trigger.press("Enter");
  await expect(sheet.getByRole("combobox", { name: "Due date" })).toHaveText("All dates");
  await choose(page, "Due date", "Today");
  await choose(page, "Status", "Open");
  await expect(rows).toHaveCount(20);
  await button(page, "Apply").press("Enter");
  await expect(trigger).toBeFocused();
  await expect(rows).toHaveCount(3);
  await expect(page).toHaveURL(/due=today&status=open/);
  await trigger.click();
  await button(page, "Reset").click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await button(page, "Apply").press("Enter");
  await expect(page.getByRole("searchbox", { name: "Search tasks" })).toBeFocused();
  await expect(rows).toHaveCount(20);
});

test("the mobile task menu keeps saved views, columns and batch selection reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, "Tasks");
  const tools = button(page, "Task tools");
  for (const name of ["Saved views", "Visible columns"]) {
    await tools.press("Enter");
    await page.getByRole("menuitem", { name }).click();
    await expect(page.getByRole("dialog").and(page.locator(":focus-within"))).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tools).toBeFocused();
  }
  await tools.click();
  await page.getByRole("menuitem", { name: "Select tasks" }).click();
  await expect(button(page, "Cancel selection")).toBeFocused();
  await page.getByRole("checkbox", { name: "Select Approve final copy" }).click();
  await expect(page.getByRole("group", { name: "Selection actions" })).toContainText("1 selected");
  await page.keyboard.press("Escape");
  await expect(tools).toBeFocused();
  await expect(page.getByRole("checkbox", { name: "Complete Approve final copy" })).not.toBeChecked();
});
