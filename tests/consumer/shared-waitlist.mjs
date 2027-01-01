import assert from "node:assert/strict";
import { once } from "node:events";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect, firefox, webkit } from "@playwright/test";

const hostCode = "test-host";
const viewerCode = "test-viewer";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const access = (page) => page.getByLabel("Access code");
async function signIn(page, code = hostCode) {
  await expect(access(page)).toBeFocused();
  await access(page).fill(code);
  await access(page).press("Enter");
  await expect(access(page)).toHaveCount(0);
}

async function startDraft(page, name) {
  await button(page, "Add party").click();
  await expect(page.getByLabel("Guest name")).toBeFocused();
  await page.getByLabel("Guest name").fill(name);
}

async function exercise(engine, createHost) {
  // Advance only the service clock to expire a real session without sleeping.
  let clock = 0;
  const service = createHost({ hostCode, viewerCode, sessionMs: 60, now: () => clock });
  const browser = await engine.launch();
  try {
    service.listen(0, "127.0.0.1");
    await once(service, "listening");
    const url = `http://127.0.0.1:${service.address().port}`;
    const context = await browser.newContext({
      viewport: { width: 320, height: 780 },
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const other = await browser.newPage();
    const errors = [];
    for (const client of [page, other]) {
      client.on("pageerror", (error) => errors.push(error.message));
      client.setDefaultTimeout(8000);
      await client.goto(url);
    }
    await access(page).fill("invalid");
    await button(page, "Sign in").click();
    await expect(page.getByRole("alert")).toContainText("Check the access code");
    await signIn(page);
    await startDraft(page, "Noor");
    // Commit, then drop the reply. A retry must not add a second party.
    await page.route(
      "**/api/waitlist",
      async (route) => {
        const response = await route.fetch();
        assert.equal(response.status(), 200);
        await route.abort();
      },
      { times: 1 },
    );
    await button(page, "Join waitlist").press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("alert")).toContainText("Could not confirm");
    await expect(page.getByLabel("Guest name")).toHaveValue("Noor");
    await expect(button(page, "Retry join")).toBeFocused();
    await button(page, "Retry join").click();
    await expect(button(page, "Seat Noor")).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await signIn(other);
    // Hold the request long enough to inspect the exact pending action.
    const pending = Promise.withResolvers();
    await other.route(
      "**/api/waitlist",
      async (route) => {
        await pending.promise;
        await route.continue();
      },
      { times: 1 },
    );
    try {
      await button(other, "Seat Noor").click();
      await expect(button(other, "Seat Noor")).toHaveAttribute("aria-busy", "true");
      await expect(button(other, "Refresh")).toBeDisabled();
    } finally {
      pending.resolve();
    }
    await expect(other.getByText("Nobody waiting")).toBeVisible();
    await button(page, "Seat Noor").press("Enter");
    await expect(page.getByText(/The waitlist changed/)).toBeVisible();
    await expect(button(page, "Seat Noor")).toHaveCount(0);
    await button(page, "Refresh").click();
    await expect(page.getByRole("radio", { name: "Waiting" })).toBeFocused();

    await startDraft(page, "Lee");
    clock += 60;
    await button(page, "Join waitlist").click();
    await expect(page.getByRole("alert")).toContainText("Access ended");
    await expect(page.getByText("Noor", { exact: true })).toHaveCount(0);
    await signIn(page);
    await expect(page.getByLabel("Guest name")).toHaveValue("Lee");
    await button(page, "Retry join").click();
    await expect(button(page, "Seat Lee")).toBeVisible();
    // The row can render before the closing dialog restores focus. Otherwise
    // that handoff can redirect Refresh's Enter key to Add party in Firefox.
    await expect(button(page, "Add party")).toBeFocused();
    await page.context().setOffline(true);
    await button(page, "Refresh").press("Enter");
    await expect(page.getByText(/Check your connection/)).toBeVisible();
    await expect(button(page, "Refresh")).toBeFocused();
    await expect(button(page, "Seat Lee")).toBeDisabled();
    await page.context().setOffline(false);
    await button(page, "Refresh").click();
    await expect(button(page, "Seat Lee")).toBeEnabled();
    // Another host seats the party between a lost reply and a retry.
    await other.reload();
    await signIn(other);
    await startDraft(page, "Sam");
    await page.route(
      "**/api/waitlist",
      async (route) => {
        await route.fetch();
        await route.abort();
      },
      { times: 1 },
    );
    await button(page, "Join waitlist").click();
    await expect(button(page, "Retry join")).toBeVisible();
    await button(other, "Refresh").click();
    await button(other, "Seat Sam").click();
    await expect(button(other, "Seat Sam")).toHaveCount(0);
    await button(page, "Retry join").click();
    await expect(page.getByText("Sam is already seated.")).toBeVisible();
    await expect(button(page, "Return Sam")).toBeVisible();
    await button(page, "Clear seated parties").click();
    await expect(button(page, "Cancel")).toBeFocused();
    await page.context().setOffline(true);
    await button(page, "Clear seated").press("Enter");
    await expect(page.getByText(/Check your connection/)).toBeVisible();
    await expect(page.getByRole("radio", { name: "Seated" })).toBeFocused();
    await page.context().setOffline(false);
    await button(page, "Sign out").click();
    await signIn(page, viewerCode);
    await expect(page.getByText("Shared · Read only")).toBeVisible();
    await expect(button(page, "Add party")).toHaveCount(0);
    await expect(button(page, "Seat Lee")).toHaveCount(0);
    await page.getByRole("radio", { name: "Seated" }).click();
    await expect(page.getByText("Noor", { exact: true })).toBeVisible();
    await expect(button(page, "Return Noor")).toHaveCount(0);
    await expect(button(page, "Clear seated parties")).toHaveCount(0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual((await page.context().storageState()).origins, []);
    if (engine === chromium) {
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
    }
    await page.reload();
    await expect(access(page)).toBeFocused();
    assert.deepEqual(errors, []);
    console.log("Verified shared waitlist in", engine.name());
  } finally {
    await browser.close();
    service.close();
  }
}

export async function verifyShared(app) {
  const { createHost } = await import(pathToFileURL(join(app, "server.mjs")).href);
  for (const engine of [chromium, firefox, webkit]) await exercise(engine, createHost);
}
