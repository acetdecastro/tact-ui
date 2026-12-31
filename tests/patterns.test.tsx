// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Attachments } from "../apps/showcase/docs/previews/Attachments";
import { ProfileSettings } from "../apps/showcase/docs/previews/ProfileSettings";
import { ResolveEdits } from "../apps/showcase/docs/previews/ResolveEdits";
import { SearchRecords } from "../apps/showcase/docs/previews/SearchRecords";
import { SignIn } from "../apps/showcase/docs/previews/SignIn";

afterEach(cleanup);

test("rejected sign-in inputs receive focus and request failures stay separate", async () => {
  const user = userEvent.setup();
  const verifyCode = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
  const saveName = vi.fn().mockRejectedValueOnce(new Error("Offline")).mockResolvedValue(undefined);
  render(<SignIn service={{ sendCode: async () => {}, verifyCode, saveName }} />);
  await user.type(screen.getByLabelText("Email address"), "kai@example.com{Enter}");
  const code = await screen.findByLabelText("Six-digit code");
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading")));
  await user.type(code, "111111");
  await user.click(screen.getByRole("button", { name: "Verify code" }));
  await waitFor(() => expect(document.activeElement).toBe(code));
  expect(code.getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole("textbox", { description: /Check the code/ })).toBe(code);
  await user.clear(code);
  expect(screen.queryByRole("alert")).toBeNull();
  await user.type(code, "123456{Enter}");
  const name = await screen.findByLabelText("Display name");
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading")));
  await user.type(name, "   ");
  const save = screen.getByRole("button", { name: "Save profile" });
  await user.click(save);
  await waitFor(() => expect(document.activeElement).toBe(name));
  expect(screen.getByRole("textbox", { description: /Enter your display name/ })).toBe(name);
  expect(saveName).not.toHaveBeenCalled();
  await user.type(name, "Kai");
  await user.click(save);
  await screen.findByText(/couldn’t complete/);
  expect(name.getAttribute("aria-invalid")).not.toBe("true");
  expect(document.activeElement).toBe(save);
  await user.keyboard("{Enter}");
  await screen.findByRole("heading", { name: "Welcome, Kai" });
  expect(saveName).toHaveBeenLastCalledWith("Kai");
});

test("a slow profile save retains keyboard focus and suppresses repeat activation", async () => {
  const user = userEvent.setup();
  const initial = { name: "Mia", digest: false };
  let fail!: (error: Error) => void;
  const request = new Promise<typeof initial>((_, reject) => {
    fail = reject;
  });
  const save = vi.fn(() => request);
  render(<ProfileSettings initial={initial} save={save} />);
  const name = screen.getByLabelText("Display name");
  await user.type(name, " Reyes");
  const submit = screen.getByRole("button", { name: "Save changes" });
  await user.click(submit);
  expect(document.activeElement).toBe(submit);
  expect(submit.getAttribute("aria-busy")).toBe("true");
  expect(submit.getAttribute("aria-disabled")).toBe("true");
  await user.keyboard("{Enter} ");
  expect(save).toHaveBeenCalledOnce();
  fail(new Error("Offline"));
  await screen.findByText(/Couldn’t save/);
  expect(document.activeElement).toBe(submit);
  await user.click(screen.getByRole("button", { name: "Discard" }));
  expect(document.activeElement).toBe(name);
});

test("attachments submit FormData and preserve the same files for a failed upload retry", async () => {
  const user = userEvent.setup();
  const upload = vi
    .fn<(data: FormData) => Promise<void>>()
    .mockRejectedValueOnce(new Error("Unavailable"))
    .mockResolvedValue(undefined);
  render(<Attachments upload={upload} />);
  const file = new File(["text"], "brief.txt");
  const picker = screen.getByLabelText("Attach files");
  await user.upload(picker, [file]);
  await user.upload(picker, [file]);
  const submit = screen.getByRole("button", { name: "Upload 1 file" });
  await user.click(submit);
  await screen.findByText(/Upload failed/);
  await user.click(submit);
  await screen.findByText("1 file attached.");
  expect(upload).toHaveBeenCalledTimes(2);
  for (const [data] of upload.mock.calls) {
    expect(data.getAll("attachments")).toHaveLength(1);
    expect(data.get("attachments")).toBe(file);
  }
});

test("an account edit survives rejection and the response determines the saved name", async () => {
  const user = userEvent.setup();
  const initial = { name: "Mia Santos", digest: false };
  const save = vi
    .fn()
    .mockRejectedValueOnce(new Error("Unavailable"))
    .mockResolvedValue({ name: "Kai Reyes", digest: false });
  render(<ProfileSettings initial={initial} save={save} />);
  const name = screen.getByRole<HTMLInputElement>("textbox", { name: "Display name" });
  await user.clear(name);
  await user.type(name, " Kai ");
  const submit = screen.getByRole("button", { name: "Save changes" });
  await user.click(submit);
  await screen.findByText(/Couldn’t save/);
  expect(screen.getByText(initial.name)).toBeTruthy();
  expect(name.value).toBe(" Kai ");
  await user.click(submit);
  await screen.findByText("Profile saved.");
  expect(save).toHaveBeenLastCalledWith({ name: "Kai", digest: false });
  expect(name.value).toBe("Kai Reyes");
});

test("a new workspace distinguishes an empty collection from a failed search", () => {
  render(<SearchRecords invoices={[]} />);
  expect(screen.getByRole("heading").textContent).toBe("No invoices yet");
  expect(screen.queryByRole("button", { name: "Reset search" })).toBeNull();
});

test("a retry uses the reviewed version and preserves a readable draft if permission changes", async () => {
  const user = userEvent.setup();
  const save = vi
    .fn()
    .mockResolvedValueOnce({ status: "conflict", current: { text: "Updated", version: "two" } })
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ status: "forbidden" });
  render(<ResolveEdits initial={{ text: "First", version: "one" }} save={save} />);
  const field = screen.getByLabelText("Your handoff note") as HTMLTextAreaElement;
  await user.type(field, " draft");
  await user.click(screen.getByRole("button", { name: "Save note" }));
  const replace = await screen.findByRole("button", { name: "Replace latest note" });
  expect(save).toHaveBeenCalledTimes(1);
  await user.click(replace);
  await screen.findByText(/Could not confirm/);
  await user.click(replace);
  await screen.findByText(/Editing access ended/);
  expect(save.mock.calls.map(([change]) => change.version)).toEqual(["one", "two", "two"]);
  expect(field.value).toBe("First draft");
  expect(field.readOnly).toBe(true);
  expect(screen.queryByRole("button")).toBeNull();
});
