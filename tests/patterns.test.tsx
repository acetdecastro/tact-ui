// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Attachments } from "../apps/showcase/docs/previews/Attachments";
import { ProfileSettings } from "../apps/showcase/docs/previews/ProfileSettings";
import { SearchRecords } from "../apps/showcase/docs/previews/SearchRecords";

afterEach(cleanup);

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
