// @vitest-environment jsdom
import {
  AlertDialog,
  Button,
  Dialog,
  DialogClose,
  Drawer,
  Notice,
  Popover,
  PopoverClose,
  ToastProvider,
  useToast,
} from "@tact-ui/react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

test("a popover forwards panel and trigger refs and closes without submitting a nested form", async () => {
  const user = userEvent.setup();
  const submit = vi.fn();
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  const field = createRef<HTMLInputElement>();
  const done = createRef<HTMLButtonElement>();
  render(
    <div data-tact-theme="dark">
      <Popover
        title="Quick search"
        description="Search by name"
        trigger={<Button ref={trigger}>Find</Button>}
        ref={panel}
        initialFocus={field}
      >
        <form onSubmit={submit}>
          <input aria-label="Name" ref={field} />
          <PopoverClose ref={done}>Done</PopoverClose>
        </form>
      </Popover>
    </div>,
  );
  await user.click(screen.getByRole("button", { name: "Find" }));
  const popup = await screen.findByRole("dialog", {
    name: "Quick search",
    description: "Search by name",
  });
  expect(panel.current).toBe(popup);
  expect(popup.closest('[data-tact-theme="dark"]')).toBeTruthy();
  await waitFor(() => expect(document.activeElement).toBe(field.current));
  const close = screen.getByRole("button", { name: "Done" });
  expect(done.current).toBe(close);
  await user.click(close);
  await waitFor(() => expect(document.activeElement).toBe(trigger.current));
  expect(submit).not.toHaveBeenCalled();
});

test("controlled popovers wait for state changes and report Escape", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const view = (open: boolean) => (
    <Popover title="Totals" open={open} onOpenChange={change} trigger={<Button>Reports</Button>}>
      Six invoices
    </Popover>
  );
  const { rerender } = render(view(false));
  await user.click(screen.getByRole("button", { name: "Reports" }));
  expect(change).toHaveBeenCalledWith(true, expect.anything());
  expect(screen.queryByRole("dialog")).toBeNull();
  rerender(view(true));
  const close = await screen.findByRole("button", { name: "Close" });
  await waitFor(() => expect(document.activeElement).toBe(close));
  await user.keyboard("{Escape}");
  expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
  expect(screen.getByRole("dialog")).toBeTruthy();
  rerender(view(false));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("a nested alert focuses Cancel, closes independently, and confirms only by explicit action", async () => {
  const user = userEvent.setup();
  const reset = vi.fn();
  render(
    <Dialog title="Settings" trigger={<Button>Preferences</Button>}>
      <AlertDialog
        trigger={<Button>Reset</Button>}
        title="Reset preferences?"
        description="Your saved books will stay available."
        onConfirm={reset}
        destructive
        confirmLabel="Restore defaults"
      />
    </Dialog>,
  );
  const opener = screen.getByRole("button", { name: "Preferences" });
  await user.click(opener);
  const trigger = await screen.findByRole("button", { name: "Reset" });
  await user.click(trigger);
  await screen.findByRole("alertdialog", {
    name: "Reset preferences?",
    description: "Your saved books will stay available.",
  });
  expect(
    screen.getByRole("alertdialog").querySelector(".kubai-icon-trash")?.getAttribute("aria-hidden"),
  ).toBe("true");
  const safe = screen.getByRole("button", { name: "Cancel" });
  await waitFor(() => expect(document.activeElement).toBe(safe));
  await user.keyboard("{Enter}");
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  expect(reset).not.toHaveBeenCalled();
  await user.click(trigger);
  await user.click(await screen.findByRole("button", { name: "Restore defaults" }));
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  expect(reset).toHaveBeenCalledOnce();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(document.activeElement).toBe(opener));
});

test("the drawer shares scoped styles, forwards close refs and respects the final focus target", async () => {
  const user = userEvent.setup();
  const done = createRef<HTMLButtonElement>();
  const next = createRef<HTMLButtonElement>();
  const submit = vi.fn();
  render(
    <div data-tact-density="compact">
      <Drawer title="Edit profile" side="left" trigger={<Button>Edit</Button>} finalFocus={next}>
        <form onSubmit={submit}>
          <DialogClose ref={done}>Done</DialogClose>
        </form>
      </Drawer>
      <Button ref={next}>Next step</Button>
    </div>,
  );
  await user.click(screen.getByRole("button", { name: "Edit" }));
  const drawer = await screen.findByRole("dialog", { name: "Edit profile" });
  expect(drawer.closest('[data-tact-density="compact"]')).toBeTruthy();
  expect(drawer.getAttribute("data-swipe-direction")).toBe("left");
  const action = screen.getByRole("button", { name: "Done" });
  expect(done.current).toBe(action);
  await user.click(action);
  await waitFor(() => expect(document.activeElement).toBe(next.current));
  expect(submit).not.toHaveBeenCalled();
});

test("the notice live region persists when empty while its actions follow the message", async () => {
  const user = userEvent.setup();
  const dismiss = vi.fn();
  const undo = createRef<HTMLButtonElement>();
  const notice = (message: string | null) => (
    <Notice
      message={message}
      action={<Button ref={undo}>Undo</Button>}
      onDismiss={dismiss}
      dismissLabel="Dismiss result"
    />
  );
  const { rerender } = render(notice(null));
  const region = screen.getByRole("status");
  expect(region.childElementCount).toBe(0);
  rerender(notice("Payment saved"));
  expect(region.textContent).toContain("Payment saved");
  expect(region.firstElementChild?.getAttribute("data-tone")).toBe("neutral");
  expect(region.querySelector(".tact-status")).toBeNull();
  expect(undo.current).toBe(screen.getByRole("button", { name: "Undo" }));
  await user.click(screen.getByRole("button", { name: "Dismiss result" }));
  expect(dismiss).toHaveBeenCalledOnce();
  rerender(notice(null));
  expect(screen.getByRole("status")).toBe(region);
  expect(region.childElementCount).toBe(0);
});

test("notice tone leaves urgency under the application's control", () => {
  const { rerender } = render(<Notice tone="error" message="Sync failed" />);
  const status = screen.getByRole("status");
  expect(status.querySelector(".kubai-duotone.kubai-icon-circle-x")).toBeTruthy();
  expect(status.querySelector(".tact-status")?.getAttribute("data-tone")).toBe("error");
  expect(status.querySelector(".tact-status")?.getAttribute("aria-hidden")).toBe("true");
  rerender(<Notice role="alert" tone="warning" message="Unsaved changes will be lost" />);
  expect(screen.getByRole("alert").textContent).toBe("Unsaved changes will be lost");
});

function SyncControls() {
  const toast = useToast();
  return (
    <>
      <Button
        onClick={() =>
          toast.add({ title: "Saved", id: "save", tone: "success", actionProps: { children: "Undo" } })
        }
      >
        Save
      </Button>
      <Button onClick={() => toast.add({ title: "Updated", id: "save" })}>Update</Button>
      <Button onClick={() => toast.close("save")}>Clear</Button>
    </>
  );
}

test("useToast refreshes an existing notification by id and can dismiss it", async () => {
  const user = userEvent.setup();
  render(
    <ToastProvider timeout={0}>
      <SyncControls />
    </ToastProvider>,
  );
  await user.click(screen.getByRole("button", { name: "Save" }));
  await screen.findByText("Saved");
  expect(screen.getByRole("dialog").getAttribute("data-tone")).toBe("success");
  expect(screen.getByRole("button", { name: "Undo" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Update" }));
  await screen.findByText("Updated");
  expect(screen.getByRole("dialog").getAttribute("data-tone")).toBe("neutral");
  expect(screen.getByRole("dialog").querySelector(".tact-status")).toBeNull();
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(screen.queryByText("Saved")).toBeNull();
  expect(screen.getAllByRole("button", { name: "Dismiss notification" })).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  await waitFor(() => expect(screen.queryByText("Updated")).toBeNull());
});

test("a toast update keeps unspecified fields and can remove a shortcut", async () => {
  const user = userEvent.setup();
  render(
    <ToastProvider timeout={0}>
      {(toast) => (
        <>
          <SyncControls />
          <Button
            onClick={() => toast.update("save", { description: "Synced", actionProps: undefined })}
          >
            Finish
          </Button>
          <Button onClick={() => toast.update("save", { tone: "information" })}>Change tone</Button>
        </>
      )}
    </ToastProvider>,
  );
  await user.click(screen.getByRole("button", { name: "Save" }));
  await screen.findByRole("button", { name: "Undo" });
  await user.click(screen.getByRole("button", { name: "Finish" }));
  const notification = await screen.findByRole("dialog", { name: "Saved", description: "Synced" });
  expect(notification.getAttribute("data-tone")).toBe("success");
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Change tone" }));
  expect(notification.getAttribute("data-tone")).toBe("information");
  expect(notification.querySelector(".tact-status")?.getAttribute("data-tone")).toBe("information");
});
