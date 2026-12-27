// @vitest-environment jsdom
import {
  Button,
  Dialog,
  Field,
  IconButton,
  PlusIcon,
  TextInput,
  Checkbox,
  Switch,
  Menu,
  Select,
  Tooltip,
  Pagination,
  Link,
} from "@tact-ui/react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

test("alternate button labels expose one action at a time and keep the same focus target", async () => {
  const user = userEvent.setup();
  const action = (when: boolean, loading = false) => (
    <Button alternate={{ when, content: "Hide sessions" }} loading={loading}>
      Show sessions
    </Button>
  );
  const { rerender } = render(action(false));
  const button = screen.getByRole("button", { name: "Show sessions" });
  await user.tab();
  rerender(action(true));
  expect(screen.getByRole("button", { name: "Hide sessions" })).toBe(button);
  expect(document.activeElement).toBe(button);
  expect(button.hasAttribute("aria-pressed")).toBe(false);
  rerender(action(true, true));
  expect(screen.getByRole("button", { name: "Show sessions", busy: true })).toBe(button);
});

test("a pending action keeps its name and blocks duplicate submissions", async () => {
  const user = userEvent.setup();
  const submit = vi.fn();
  const ref = createRef<HTMLButtonElement>();
  const button = (loading: boolean) => (
    <Button ref={ref} onClick={submit} loading={loading}>
      Create invoice
    </Button>
  );
  const { rerender } = render(button(true));
  const action = screen.getByRole("button", { name: "Create invoice" });
  expect(ref.current).toBe(action);
  expect(action.getAttribute("aria-busy")).toBe("true");
  await user.click(action);
  expect(submit).not.toHaveBeenCalled();
  rerender(button(false));
  await user.tab();
  await user.keyboard("{Enter}");
  expect(submit).toHaveBeenCalledOnce();
});

test("an icon-only action owns the name and a decorative glyph remains hidden", async () => {
  const user = userEvent.setup();
  const add = vi.fn();
  render(
    <IconButton aria-label="Add book" onClick={add}>
      <PlusIcon />
    </IconButton>,
  );
  const action = screen.getByRole("button", { name: "Add book" });
  const glyph = action.querySelector("svg");
  expect(glyph?.getAttribute("aria-hidden")).toBe("true");
  expect(glyph?.getAttribute("width")).toBe("20");
  await user.tab();
  expect(document.activeElement).toBe(action);
  await user.keyboard(" ");
  expect(add).toHaveBeenCalledOnce();
});

test("a meaningful icon is named and rendered in the initial server HTML", () => {
  const html = renderToString(<PlusIcon size={24} title="Add" />);
  expect(html).toContain('role="img"');
  expect(html).toContain("<title>Add</title>");
  expect(html).toContain('width="24"');
});

test("a field links its label, hint and validation message to the input", async () => {
  const user = userEvent.setup();
  const field = (error?: string) => (
    <Field label="Book" hint="Enter a title" error={error}>
      <TextInput />
    </Field>
  );
  const { rerender } = render(field());
  const input = screen.getByRole("textbox", { name: "Book", description: "Enter a title" });
  await user.click(screen.getByText("Book"));
  expect(document.activeElement).toBe(input);
  rerender(field("Title is required"));
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const error = screen.getByRole("alert");
  expect(error.textContent).toBe("Title is required");
  expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
  await user.type(input, "Norwegian Wood");
  rerender(field());
  expect(screen.getByDisplayValue("Norwegian Wood")).toBe(input);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(input.getAttribute("aria-invalid")).not.toBe("true");
});

test("keyboard dismissal restores focus to the dialog's trigger", async () => {
  const user = userEvent.setup();
  render(
    <Dialog title="Log reading" trigger={<Button>Log</Button>} description="Add a session">
      <TextInput aria-label="Minutes" />
    </Dialog>,
  );
  const trigger = screen.getByRole("button", { name: "Log" });
  await user.tab();
  await user.keyboard("{Enter}");
  const dialog = await screen.findByRole("dialog", {
    name: "Log reading",
    description: "Add a session",
  });
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  await user.keyboard("{Escape}");
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("keyboard focus skips disabled controls and activation updates checkbox and switch state", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Checkbox aria-label="All books" indeterminate disabled />
      <Checkbox aria-label="Selected book" />
      <Switch aria-label="Daily reminder" defaultChecked />
    </>,
  );
  expect(screen.getByRole("checkbox", { name: "All books" }).getAttribute("aria-checked")).toBe("mixed");
  await user.tab();
  await user.keyboard(" ");
  expect(screen.getByRole("checkbox", { checked: true })).toBe(document.activeElement);
  await user.tab();
  await user.keyboard(" ");
  expect(screen.getByRole("switch", { checked: false })).toBe(document.activeElement);
});

test("an uncontrolled select shows a label and submits its underlying value", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(
    <form aria-label="Filters">
      <Select
        aria-label="Status"
        name="status"
        defaultValue="all"
        onValueChange={onValueChange}
        options={[
          { label: "All statuses", value: "all" },
          { label: "Paid", value: "paid" },
        ]}
      />
    </form>,
  );
  const action = screen.getByRole("combobox", { name: "Status" });
  expect(action.textContent).toContain("All statuses");
  await user.tab();
  await user.keyboard("{Enter}");
  await screen.findByRole("option", { name: "Paid" });
  await user.keyboard("{ArrowDown}{Enter}");
  expect(onValueChange).toHaveBeenCalledWith("paid");
  expect(action.textContent).toContain("Paid");
  expect(new FormData(screen.getByRole<HTMLFormElement>("form")).get("status")).toBe("paid");
});

test("a menu exposes disabled items and returns focus after selecting an action", async () => {
  const user = userEvent.setup();
  const run = vi.fn();
  render(
    <Menu
      trigger={<Button>Actions</Button>}
      items={[
        { label: "Download", onClick: run },
        { label: "Delete", onClick: vi.fn(), disabled: true },
      ]}
    />,
  );
  const trigger = screen.getByRole("button", { name: "Actions" });
  await user.tab();
  await user.keyboard("{Enter}");
  const unavailable = await screen.findByRole("menuitem", { name: "Delete" });
  expect(unavailable.getAttribute("aria-disabled")).toBe("true");
  await user.keyboard("{Enter}");
  expect(run).toHaveBeenCalledOnce();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

test("a tooltip is available on focus and dismisses without moving focus", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Log reading">
      <IconButton aria-label="Log reading">
        <PlusIcon />
      </IconButton>
    </Tooltip>,
  );
  const action = screen.getByRole("button", { name: "Log reading" });
  await user.tab();
  const tip = await screen.findByRole("tooltip");
  expect(action.getAttribute("aria-describedby")).toBe(tip.id);
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByText("Log reading")).toBeNull());
  expect(document.activeElement).toBe(action);
});

test("pagination respects empty, first and final pages", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const pages = (page: number, total: number) => (
    <Pagination page={page} pageSize={6} total={total} noun="invoices" onPageChange={change} />
  );
  const { rerender } = render(pages(1, 0));
  const previous = screen.getByRole("button", { name: "Previous page" });
  const next = screen.getByRole("button", { name: "Next page" });
  await user.click(next);
  rerender(pages(1, 8));
  await user.click(previous);
  await user.click(next);
  rerender(pages(2, 8));
  expect(screen.getByRole("navigation").textContent).toContain("7–8 of 8 invoices");
  await user.click(next);
  await user.click(previous);
  expect(change.mock.calls).toEqual([[2], [1]]);
});

test("an inline link retains native keyboard behavior", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
  render(
    <Link href="/examples/reader" onClick={onClick}>
      Open app
    </Link>,
  );
  const link = screen.getByRole("link", { name: "Open app" });
  expect(link.getAttribute("href")).toBe("/examples/reader");
  await user.tab();
  await user.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledOnce();
});
