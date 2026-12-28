import { expect, test, type Page } from "@playwright/test";
import { openPreview } from "./preview";
const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function delay(p: Page, product: string) {
  await p.addInitScript(
    (product) =>
      sessionStorage.setItem(`tact.demo.${product}`, JSON.stringify({ mode: "slow", latency: "1500" })),
    product,
  );
}
test("Folio merges a delayed log with another tab and Undo preserves the other tab", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await delay(page, "folio");
  for (const p of [page, other]) {
    await p.goto("/examples/reader");
    await btn(p, "Log reading").click();
    await p.getByLabel("Book title").fill(p === page ? "Slow tab" : "Quick tab");
    await p.getByLabel("Minutes").fill("12");
  }
  await btn(page, "Save session").click();
  await btn(other, "Save session").click();
  await expect(btn(other, "Undo")).toBeVisible();
  await expect(btn(page, "Undo")).toBeVisible();
  await expect(page.locator("h1")).toHaveText("48 min");
  await btn(page, "Undo").click();
  await expect(other.locator("h1")).toHaveText("36 min");
  await expect(other.getByText("Quick tab")).toBeVisible();
});
test("Relay preserves pending task completion across modules", async ({ page }) => {
  await page.goto("/examples/relay?view=tasks");
  await btn(page, "Sign in").click();
  await expect(btn(page, "New task")).toBeVisible();
  await delay(page, "relay");
  await page.reload();
  const task = page.getByRole("checkbox", { name: /Approve final copy/ });
  await task.click();
  await expect(task).toBeChecked();
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Overview");
  await expect(btn(page, "Undo")).toBeVisible();
  await page.goto("/examples/relay?view=tasks");
  await expect(task).toBeChecked();
});
async function pay(page: Page, id: string) {
  await btn(page, `Actions for ${id}`).click();
  await page.getByRole("menuitem", { name: "Mark as paid" }).click();
}
for (const leave of [true, false])
  test(
    leave ? "Payment follows the user to Overview" : "Two pending invoices settle independently",
    async ({ page }) => {
      await delay(page, "ledger");
      await page.goto("/examples/invoices");
      await pay(page, "INV-1046");
      if (leave) {
        await page.getByRole("link", { name: "Overview", exact: true }).click();
        await expect(page.locator("h1")).toHaveText("Overview");
        await expect(btn(page, "Undo")).toBeVisible();
        await page.goto("/examples/invoices");
      } else {
        await pay(page, "INV-1047");
        await expect(page.locator("tbody tr[aria-busy=true]")).toHaveCount(2);
        await expect(page.getByRole("row").filter({ hasText: "INV-1047" })).toContainText("Paid");
      }
      await expect(page.getByRole("row").filter({ hasText: "INV-1046" })).toContainText("Paid");
    },
  );

test("Folio history and Ledger activity keep the original list and return focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/examples/reader");
  const book = btn(page, "The Creative Act");
  await book.click();
  const drawer = page.locator(".tact-drawer");
  await expect(drawer.getByRole("list", { name: "Reading history" })).toContainText("14 min");
  await page.keyboard.press("Escape");
  await expect(book).toBeFocused();
  await page.goto("/examples/invoices");
  await btn(page, "INV-1048").click();
  await expect(drawer.getByRole("listitem")).toHaveCount(3);
  await expect(drawer.locator("time")).toHaveText(["Jan 28, 2027", "Jan 28, 2027", "Jan 31, 2027"]);
  expect(await drawer.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(btn(page, "INV-1048")).toBeFocused();
});
test("Relay shows the assignee roster and live deadlines in project details", async ({ page }) => {
  await page.goto("/examples/relay?view=projects&project=launch");
  await btn(page, "Sign in").click();
  const group = page.getByRole("group", { name: "Website launch contributors" });
  await expect(group.getByRole("img")).toHaveCount(2);
  const more = btn(page, "+2 · Show all 4 members");
  await more.press("Enter");
  const list = page.getByRole("dialog", { name: "Website launch contributors" });
  await expect(list.getByRole("listitem")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await btn(page, "View deadlines").click();
  await expect(page.getByRole("list", { name: "Open tasks by deadline" })).toContainText(
    "Approve final copy",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("checkbox", { name: "Complete Approve final copy" }).click();
  await expect(btn(page, "View deadlines")).toHaveCount(0);
  await btn(page, "Undo").click();
  await expect(btn(page, "View deadlines")).toBeVisible();
});
test("Relative date choices observe bounds and use local calendar days", async ({ page }) => {
  await page.goto("/examples/reader");
  await btn(page, "Log reading").click();
  const day = page.getByLabel("Reading date");
  const today = await day.inputValue();
  await btn(page, "Choose date").click();
  await btn(page, "Yesterday").click();
  await expect(day).toHaveValue(new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10));
});
test("action countdown pauses on hover, respects reduced motion and skips passive toasts", async ({
  page,
}) => {
  await openPreview(page, "toast");
  await btn(page, "Preview stack").click();
  const bar = page.locator(".tact-toast-countdown");
  await expect(bar).toHaveCount(1);
  await expect(bar).toHaveCSS("animation-duration", "5s");
  await btn(page, "Details").hover();
  await expect(bar).toHaveCSS("animation-play-state", "paused");
  await page.mouse.move(10, 10);
  await expect(bar).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(bar).toHaveCSS("animation-name", "none");
});
test("Ledger rejects a payment without blocking the next one and retries just the failed row", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("tact.demo.ledger", JSON.stringify({ next: "error" })),
  );
  await page.goto("/examples/invoices");
  await pay(page, "INV-1046");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("INV-1046");
  await pay(page, "INV-1047");
  await expect(page.getByRole("row").filter({ hasText: "INV-1047" })).toContainText("Paid");
  await btn(page, "Retry").click();
  await expect(page.getByRole("row").filter({ hasText: "INV-1046" })).toContainText("Paid");
  await btn(page, "Undo").click();
  await expect(page.getByRole("row").filter({ hasText: "INV-1046" })).toContainText("Overdue");
  await expect(page.getByRole("row").filter({ hasText: "INV-1047" })).toContainText("Paid");
});

test("the contributor roster opens by keyboard and timeline updates without navigation", async ({
  page,
}) => {
  await openPreview(page, "avatar-group");
  const more = btn(page, "+2 · Show all 4 members");
  await expect(more).toBeVisible();
  const overlaps = await page.locator(".guide-preview .tact-avatar").evaluateAll((avatars) => {
    const boxes = avatars.map((el) => el.getBoundingClientRect());
    return boxes.slice(1).map((box, i) => boxes[i].right - box.left);
  });
  expect(overlaps[0]).toBeGreaterThan(0);
  expect(overlaps).toEqual([overlaps[0], overlaps[0]]);
  await more.press("Enter");
  await expect(page.getByRole("dialog", { name: "Contributors" }).getByRole("listitem")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await btn(page, "Expand").click();
  await expect(page.getByRole("group", { name: "Contributors" }).getByRole("img")).toHaveCount(4);
  await openPreview(page, "timeline");
  const list = page.getByRole("list", { name: "Invoice activity" });
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await btn(page, "Mark as paid").click();
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await btn(page, "Undo").click();
  await expect(list.getByRole("listitem")).toHaveCount(2);
});
test("Ledger cancels slow payments on reset and confirms warnings once", async ({ page }) => {
  await delay(page, "ledger");
  await page.goto("/examples/invoices");
  await pay(page, "INV-1046");
  await btn(page, "Reset demo controls").click();
  await expect(page.getByText("Saving payment for INV-1046…")).toHaveCount(0);
  await btn(page, "Settings").click();
  await btn(page, "Demo controls").click();
  await page.getByRole("combobox", { name: "Next action" }).click();
  await page.getByRole("option", { name: "Warning" }).click();
  await page.keyboard.press("Escape");
  await pay(page, "INV-1047");
  await expect(page.getByRole("alertdialog")).toContainText("INV-1047");
  await btn(page, "Continue").click();
  await expect(page.getByRole("row").filter({ hasText: "INV-1047" })).toContainText("Paid");
  await expect(page.getByRole("row").filter({ hasText: "INV-1046" })).toContainText("Overdue");
});

test("Ledger columns resize by keyboard and pointer, reorder and pin only on desktop", async ({
  page,
}) => {
  await page.goto("/examples/invoices");
  const table = page.getByRole("table", { name: "Invoices" });
  const grip = btn(page, "Adjust Customer width");
  const cell = table.locator('th[data-column="Customer"]');
  const width = () => cell.evaluate((el) => el.getBoundingClientRect().width);
  const opacity = () => grip.evaluate((el) => getComputedStyle(el, "::after").opacity);
  await page.mouse.move(1, 1);
  await expect.poll(opacity).toBe("0");
  await cell.hover();
  await expect.poll(opacity).toBe("1");
  await page.mouse.move(1, 1);
  const before = await width();
  await grip.press("ArrowRight");
  await expect.poll(opacity).toBe("1");
  await expect.poll(width).toBeGreaterThan(before);
  const current = await width();
  const box = await grip.boundingBox();
  if (!box) throw Error("Missing handle");
  await page.mouse.move(box.x + 5, box.y + 6);
  await page.mouse.down();
  await page.mouse.move(box.x + 46, box.y + 6, { steps: 3 });
  await page.mouse.up();
  await expect.poll(width).toBeGreaterThan(current);
  await btn(page, "Columns").click();
  await page.getByRole("checkbox", { name: "Compact rows" }).click();
  await btn(page, "Later").click();
  await expect(table.locator("th").first()).toHaveText("Customer");
  await expect(table.locator("td").first()).toHaveAttribute("data-column", "Customer");
  await btn(page, "Pin").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(table).toHaveAttribute("data-density", "compact");
  await expect(table.locator("th").first()).toHaveAttribute("data-pinned", "true");
  await expect(table.locator("td").first()).toHaveCSS("position", "sticky");
  await page.setViewportSize({ width: 320, height: 750 });
  await expect(grip).toHaveCount(0);
  await expect(table.locator("td").first()).toContainText("INV-");
  await expect(page.locator("body").evaluate((el) => el.scrollWidth)).resolves.toBeLessThanOrEqual(320);
});

for (const route of ["invoices", "relay?view=tasks"]) {
  test(`Compact rows changes actual row height and survives reload in ${route}`, async ({ page }) => {
    await page.goto(`/examples/${route}`);
    if (route.startsWith("relay")) await btn(page, "Sign in").click();
    const table = page.locator("table[data-density]:visible").first();
    const row = table.locator("tbody tr").first();
    await expect(row).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const height = () => row.evaluate((el) => el.getBoundingClientRect().height);
    const regular = await height();
    const compact = page.getByRole("checkbox", { name: "Compact rows" });
    await btn(page, "Columns").click();
    await compact.check();
    await expect.poll(height).toBeLessThan(regular);
    await page.reload();
    await expect(table).toHaveAttribute("data-density", "compact");
    await expect.poll(height).toBeLessThan(regular);
    await btn(page, "Columns").click();
    await compact.uncheck();
    await expect.poll(height).toBe(regular);
  });
}

test("Ledger keeps the Amount sort control clear of its resize target", async ({ page }) => {
  await page.goto("/examples/invoices");
  const amount = page.locator('th[data-column="Amount"]');
  const grip = btn(page, "Adjust Amount width");
  const gap = () =>
    amount.evaluate((th) => {
      const sort = th.querySelector(".tact-table-sort");
      const handle = th.querySelector(".tact-grip");
      if (!sort || !handle) throw Error("Missing Amount controls");
      return handle.getBoundingClientRect().left - sort.getBoundingClientRect().right;
    });
  await expect.poll(gap).toBeGreaterThan(0);
  await page.setViewportSize({ width: 930, height: 900 });
  for (let step = 0; step < 5; step++) await grip.press("ArrowLeft");
  await expect.poll(gap).toBeGreaterThan(0);
  await amount.locator(".tact-table-sort").click();
  await expect(amount).toHaveAttribute("aria-sort", /ascending|descending/);
});

for (const name of ["table", "data-table"]) {
  test(`Compact toggles row spacing in the ${name} guide`, async ({ page }) => {
    await openPreview(page, name);
    const row = page.locator(".guide-preview tbody tr").first();
    await expect(row).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const height = () => row.evaluate((el) => el.getBoundingClientRect().height);
    const regular = await height();
    await btn(page, "Compact").click();
    await expect.poll(height).toBeLessThan(regular);
    await btn(page, "Compact").click();
    await expect.poll(height).toBe(regular);
    if (name === "data-table") {
      await btn(page, "Swap columns").click();
      const handle = btn(page, "Adjust Minutes width");
      const left = () => handle.evaluate((el) => el.getBoundingClientRect().left);
      const before = await left();
      await handle.press("ArrowRight");
      await expect.poll(left).toBeGreaterThan(before);
    }
  });
}
