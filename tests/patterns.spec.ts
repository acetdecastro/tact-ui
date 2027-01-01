import { expect, test, type Page } from "@playwright/test";
import { type PatternName, patternFiles, slug } from "../apps/showcase/docs/routes";
import { openGuide } from "./preview";

async function preview(page: Page, name: PatternName) {
  await page.goto(`/docs/${slug(name)}`);
  const example = page.locator('.guide-preview[data-ready="true"]');
  await expect(example).toBeVisible();
  await expect(page.locator(".guide-code code")).toContainText(`export function ${patternFiles[name]}(`);
  return example;
}

test("search opens a copyable sign-in flow and an incorrect code keeps the email", async ({
  page,
  context,
  browserName,
}) => {
  await openGuide(page, "/");
  await page.getByRole("button", { name: /Search with Command/ }).click();
  const search = page.getByRole("combobox", { name: "Search documentation" });
  await search.fill("onboarding");
  await search.press("Enter");
  await expect(page).toHaveURL(/docs\/sign-in-and-setup$/);
  await page.locator('.guide-preview[data-ready="true"]').waitFor();
  await page.getByLabel("Email address").fill("kai@example.com");
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page.getByRole("heading", { name: "Enter your code" })).toBeFocused();
  const code = page.getByLabel("Six-digit code");
  await code.fill("111111");
  await page.getByRole("button", { name: "Verify code" }).press("Enter");
  await expect(page.locator(".guide-preview").getByText(/Check the code/)).toBeVisible();
  await expect(code).toBeFocused();
  await expect(code).toHaveAttribute("aria-invalid", "true");
  await expect(code).toHaveAccessibleDescription(/Check the code/);
  await expect(page.getByText(/Preview code for kai@example.com/)).toBeVisible();
  await code.fill("381504");
  await expect(code).not.toHaveAttribute("aria-invalid", "true");
  await code.press("Enter");
  await expect(page.getByRole("heading", { name: "Set up your profile" })).toBeFocused();
  await page.getByLabel("Display name").fill("Kai");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("heading", { name: "Welcome, Kai" })).toBeFocused();
  await page.getByText("View SignIn.tsx").click();
  await expect(page.locator(".guide-code code")).toBeVisible();
  const snippet = await page.locator(".guide-code code").textContent();
  expect(snippet).toContain("export function SignIn(");
  const copy = page.getByRole("button", { name: "Copy code" });
  await expect(copy).toBeEnabled();
  // Only Chromium exposes the clipboard-read permission to Playwright.
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await copy.click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(snippet);
  }
});

test("profile edits save together and discard restores the saved preferences", async ({ page }) => {
  const profile = await preview(page, "Profile settings");
  const name = profile.getByLabel("Display name");
  const save = profile.getByRole("button", { name: "Save changes" });
  await name.fill("    ");
  await expect(save).toBeDisabled();
  await expect(profile.getByText("Enter a display name.")).toBeVisible();
  await name.fill("Kai Reyes");
  await profile.getByRole("switch").click();
  await save.click();
  await expect(profile.getByText("Profile saved.")).toBeVisible();
  await name.fill("Draft");
  await profile.getByRole("switch").click();
  await profile.getByRole("button", { name: "Discard" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("Kai Reyes");
  await expect(profile.getByRole("switch")).not.toBeChecked();
});

test("duplicate invitations are rejected and role changes stay scoped to the active workspace", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const access = await preview(page, "Workspace access");
  const invite = access.getByRole("button", { name: "Invite member" });
  await invite.click();
  const member = page.getByLabel("Member email");
  await expect(member).toBeFocused();
  await member.fill("KAI@example.com");
  const send = page.getByRole("button", { name: "Send invitation" });
  await expect(send).toBeDisabled();
  await member.fill("new@example.com");
  await send.click();
  await expect(invite).toBeFocused();
  const role = access.getByRole("combobox", { name: "Role for new@example.com" });
  await role.click();
  await page.getByRole("option", { name: "Editor" }).click();
  const workspace = access.getByRole("combobox", { name: "Workspace" });
  await workspace.click();
  await page.getByRole("option", { name: "Field Press" }).click();
  await expect(role).toHaveCount(0);
  await workspace.click();
  await page.getByRole("option", { name: "Forma Studio" }).click();
  await expect(role).toContainText("Editor");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("a quote leaves the current subscription intact until confirmation", async ({ page }) => {
  const billing = await preview(page, "Billing and plans");
  const review = billing.getByRole("button", { name: "Review change" });
  await expect(review).toBeDisabled();
  await billing.getByRole("radio", { name: "Annual" }).click();
  await billing.getByRole("button", { name: "Add seat" }).click();
  await expect(billing.getByRole("status")).toContainText("$480 / year");
  await review.click();
  await page.keyboard.press("Escape");
  await expect(billing.getByLabel("Seats")).toBeFocused();
  await expect(billing).toContainText("$36 / month");
  await review.click();
  const dialog = page.getByRole("dialog", { name: "Review subscription" });
  await expect(dialog).toContainText("$480 / year for 4 seats");
  await dialog.getByRole("button", { name: "Confirm change" }).click();
  await expect(billing).not.toContainText("$36 / month");
  await expect(review).toBeDisabled();
});

test("application shell preserves the selected destination between sidebar and drawer", async ({
  page,
}) => {
  const shell = await preview(page, "Application shell");
  await shell.getByRole("button", { name: "People" }).click();
  await expect(shell.getByText("Kai Reyes")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 740 });
  await shell.getByRole("button", { name: "Sections" }).click();
  const drawer = page.getByRole("dialog", { name: "Forma Studio" });
  await expect(drawer.getByRole("button", { name: "People" })).toHaveAttribute("aria-current", "page");
  await drawer.getByRole("button", { name: "Projects" }).click();
  await expect(shell.getByRole("heading", { name: "Projects" })).toBeFocused();
  await expect(shell.getByText("Website launch")).toBeVisible();
});

test("invoice search intersects filters and recovers from no matches", async ({ page }) => {
  const records = await preview(page, "Search and filters");
  const search = records.getByRole("searchbox");
  await search.fill("forma");
  await records.getByRole("button", { name: "Status" }).click();
  await page.getByRole("checkbox", { name: "Paid" }).click();
  await page.keyboard.press("Escape");
  await expect(records.getByRole("button", { name: "Status" })).toBeFocused();
  await expect(records).toContainText("1 of 4 invoices");
  await expect(records).toContainText("INV-104");
  await records.getByRole("button", { name: "Remove filter: Paid" }).click();
  await expect(search).toBeFocused();
  await expect(records).toContainText("2 of 4 invoices");
  await search.fill("absent");
  await records.getByRole("button", { name: "Reset search" }).click();
  await expect(search).toBeFocused();
  await expect(records).toContainText("4 of 4 invoices");
});

test("attachment limits preserve the selection and removed files can be picked again", async ({
  page,
}) => {
  const files = await preview(page, "File attachments");
  const picker = files.getByLabel("Attach files");
  const makeFile = (name: string) => ({ name, mimeType: "text/plain", buffer: Buffer.from("Preview") });
  await picker.setInputFiles([makeFile("brief.txt"), makeFile("draft.txt")]);
  await picker.setInputFiles([makeFile("notes.txt"), makeFile("copy.txt")]);
  await expect(files.getByText(/Selection skipped/)).toBeVisible();
  await files.getByRole("button", { name: "Remove draft.txt" }).click();
  await expect(picker).toBeFocused();
  await picker.setInputFiles(makeFile("draft.txt"));
  await files.getByRole("button", { name: "Upload 2 files" }).click();
  await expect(files.getByText("2 files attached.")).toBeVisible();
  await expect(files.getByRole("button", { name: "Upload files" })).toBeDisabled();
});

test("draft survives a failed request and a real network interruption", async ({ page, context }) => {
  const editor = await preview(page, "Offline recovery");
  const note = editor.getByLabel("Project note");
  await note.fill("Review Friday");
  await editor.getByRole("button", { name: "Save note" }).press("Enter");
  await expect(editor).toContainText("Couldn’t save.");
  await expect(editor.getByRole("button", { name: "Retry save" })).toBeFocused();
  await context.setOffline(true);
  await expect(editor.getByRole("button", { name: "Retry save" })).toBeDisabled();
  await expect(editor).toContainText("You’re offline");
  await context.setOffline(false);
  await expect(note).toHaveValue("Review Friday");
  await editor.getByRole("button", { name: "Retry save" }).click();
  await expect(editor).toContainText("Note saved.");
  await editor.getByRole("switch").click();
  await note.fill("Reviewed");
  await expect(editor.getByRole("button", { name: "Save note" })).toBeDisabled();
  await editor.getByRole("switch").click();
  await expect(note).toHaveValue("Reviewed");
  await expect(editor.getByRole("button", { name: "Save note" })).toBeEnabled();
});

test("hosts can compare a stale draft with the latest handoff and choose either version", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const example = await preview(page, "Conflicting edits");
  const note = example.getByLabel("Your handoff note");
  const save = example.getByRole("button", { name: "Save note" });
  for (const replace of [false, true]) {
    if (replace) await page.reload();
    await note.fill("Set up the terrace for four.");
    await save.press("Enter");
    await expect(example.locator("p").filter({ hasText: "Latest handoff note" })).toBeFocused();
    await expect(example.getByText(/Hold the terrace until six/)).toBeVisible();
    await expect(note).toHaveValue("Set up the terrace for four.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    if (replace) {
      await example.getByRole("button", { name: "Replace latest note" }).press("Enter");
      await expect(example.getByText("Handoff note saved.")).toBeVisible();
      await expect(note).toHaveValue("Set up the terrace for four.");
    } else {
      await example.getByRole("button", { name: "Use latest note" }).press("Enter");
      await expect(note).toHaveValue("Hold the terrace until six.");
      await expect(note).toBeFocused();
    }
    await expect(save).toBeDisabled();
  }
});
