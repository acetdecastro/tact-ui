import { expect, test, type Page } from "@playwright/test";

const relay = "/examples/relay";
const dueToday = `${relay}?view=tasks&status=open&due=today`;
const key = "tact.relay.v1";

function signIn(page: Page) {
  return page.getByRole("button", { name: "Sign in", exact: true }).click();
}

async function signOut(page: Page) {
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
}

test("Relay validates demo details, restores the sample and keeps credentials out of storage", async ({
  page,
}) => {
  await page.goto(relay);
  const email = page.getByLabel("Email", { exact: true });
  const password = page.getByLabel("Password", { exact: true });
  await expect(email).toHaveValue("alex@example.com");
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await email.fill("wrong@example.com");
  await password.fill("incorrect");
  await password.press("Enter");
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(password).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText(/Use the demo password/)).toBeVisible();
  await expect(page).toHaveURL(relay);
  await page.getByRole("button", { name: "Restore demo details" }).click();
  await expect(email).toBeFocused();
  await expect(password).toHaveAttribute("type", "password");
  await expect(page.locator("form").getByRole("alert")).toHaveCount(0);
  await password.press("Enter");
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify([sessionStorage, localStorage]));
  expect(stored).toContain("Alex Reyes");
  expect(stored).not.toMatch(/alex@example\.com|relay-demo|incorrect|wrong@example\.com/);
});

test("Relay registration opens a populated Overview, survives refresh and resets on sign-out", async ({
  page,
}) => {
  await page.goto(dueToday);
  await page.getByRole("button", { name: "Register" }).click();
  const name = page.getByLabel("Display name");
  const workspace = page.getByLabel("Workspace name");
  await expect(name).toBeFocused();
  await name.fill("  ");
  await workspace.fill("  North Studio  ");
  await page.getByRole("button", { name: "Create workspace" }).click();
  await expect(name).toBeFocused();
  await expect(page.getByText("Enter a display name.")).toBeVisible();
  await expect(workspace).toHaveValue("  North Studio  ");
  await name.fill("  Jamie Lee  ");
  await page.evaluate(() => {
    document.addEventListener("focusin", ({ target }) => {
      if (target instanceof HTMLHeadingElement) {
        document.body.dataset.firstHeading ??= target.textContent;
      }
    });
  });
  await workspace.press("Enter");
  const heading = page.getByRole("heading", { name: "Overview" });
  await expect(heading).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-first-heading", "Overview");
  await expect(page.locator("body")).toContainText("North Studio");
  await expect(page.locator("body")).toContainText("Jamie Lee");
  await expect(page.locator("main")).toContainText("Approve final copy");
  await page.reload();
  await expect(heading).toBeVisible();
  await expect(page.locator("body")).toContainText("Jamie Lee");
  await page.evaluate(() => sessionStorage.setItem("other.product", "untouched"));
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await signOut(page);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), key)).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem("other.product"))).toBe("untouched");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Jamie Lee");
  await signIn(page);
  await expect(page.locator("body")).toContainText("Alex Reyes");
  await expect(page.locator("body")).not.toContainText("North Studio");
});

test("Relay protects saved links and resumes a valid destination after sign-in", async ({ page }) => {
  // The first workspace load must restore focus even without a simulated loading delay.
  await page.addInitScript(() =>
    sessionStorage.setItem("tact.demo.relay", JSON.stringify({ previewLoads: false })),
  );
  await page.goto(dueToday);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Approve final copy");
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Tasks", exact: true })).toBeFocused();
  await expect(page.locator("main")).toContainText("Approve final copy");
  await expect(page.locator("main")).not.toContainText("Plan site navigation");
  await signOut(page);
  await page.goto(`${relay}?view=projects&project=missing`);
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
});

test("Relay recovers from unreadable data and explains a memory-only session", async ({ page }) => {
  await page.goto(relay);
  await page.evaluate((key) => sessionStorage.setItem(key, "{"), key);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.evaluate((key) => sessionStorage.setItem(key, '{"workspace":{}}'), key);
  await page.reload();
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await signOut(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Storage unavailable", "SecurityError");
      },
    });
  });
  await page.reload();
  await signIn(page);
  await expect(page.getByText(/lost on reload/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});
