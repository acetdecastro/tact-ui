// @vitest-environment jsdom
import {
  Autocomplete,
  Calendar,
  Combobox,
  DateField,
  Field,
  NumberField,
  SegmentedControl,
  Tabs,
  Textarea,
  TextInput,
} from "@tact-ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

const values = () => Object.fromEntries(new FormData(screen.getByRole<HTMLFormElement>("form")));

test("clearing a decorated input focuses the native input and updates its value once", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLInputElement>();
  const change = vi.fn();
  render(
    <form aria-label="Search">
      <Field label="Books">
        <TextInput
          ref={ref}
          name="q"
          defaultValue="Design"
          clearable
          onValueChange={change}
          leading="Filter"
          trailing="titles"
        />
      </Field>
      <TextInput aria-label="Locked" defaultValue="Fixed" clearable readOnly />
    </form>,
  );
  const input = screen.getByRole("textbox", { name: "Books" });
  expect(ref.current).toBe(input);
  await user.click(screen.getByRole("button", { name: "Clear input" }));
  expect(document.activeElement).toBe(input);
  expect(change).toHaveBeenCalledOnce();
  expect(change.mock.calls[0][0]).toBe("");
  expect(values()).toEqual({ q: "" });
});

test("a multiline control preserves Field feedback, native text limits and its ref", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLTextAreaElement>();
  render(
    <form aria-label="Session">
      <Field label="Note" error="Too short">
        <Textarea ref={ref} name="note" maxLength={5} rows={3} />
      </Field>
    </form>,
  );
  const note = screen.getByRole("textbox", { name: "Note", description: "Too short" });
  expect(ref.current).toBe(note);
  expect(ref.current?.rows).toBe(3);
  expect(note.getAttribute("aria-invalid")).toBe("true");
  await user.type(note, "A{Enter}Book");
  expect(values()).toEqual({ note: "A\nBoo" });
});

test("a textarea keeps the caller’s description alongside changing Field feedback", () => {
  const editor = (error?: string) => (
    <Field label="Note" hint="Shared with your team." error={error}>
      <Textarea aria-describedby="limit" aria-invalid={false} />
      <span id="limit">Up to 160 characters.</span>
    </Field>
  );
  const { rerender } = render(editor());
  const note = screen.getByRole("textbox", {
    name: "Note",
    description: "Up to 160 characters. Shared with your team.",
  });
  rerender(editor("Add a note."));
  expect(note.getAttribute("aria-invalid")).toBe("true");
  const alert = screen.getByRole("alert");
  expect(note.getAttribute("aria-describedby")?.split(" ")).toContain(alert.id);
  rerender(editor());
  expect(note.getAttribute("aria-invalid")).toBe("false");
  expect(note.getAttribute("aria-describedby")?.split(" ")).not.toContain(alert.id);
  expect(screen.getByRole("textbox", { description: /160 characters. Shared/ })).toBe(note);
});

test("NumberField steps in bounds and submits an unformatted value", async () => {
  const user = userEvent.setup();
  render(
    <form aria-label="Goal">
      <Field label="Minutes" hint="Daily">
        <NumberField name="minutes" min={10} max={20} step={5} defaultValue={15} />
      </Field>
    </form>,
  );
  const input = screen.getByRole("textbox", { name: "Minutes", description: "Daily" });
  await user.click(input);
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(values()).toEqual({ minutes: "20" });
  await user.click(screen.getByRole("button", { name: "Decrease value" }));
  expect(values()).toEqual({ minutes: "15" });
});

test("an autocomplete accepts free text while a combobox submits only its selection", async () => {
  const user = userEvent.setup();
  render(
    <form aria-label="Book">
      <Field label="Title">
        <Autocomplete name="title" items={["Just Kids"]} />
      </Field>
      <Field label="Author">
        <Combobox name="author" items={["Patti Smith"]} defaultValue="Patti Smith" />
      </Field>
    </form>,
  );
  await user.type(screen.getByLabelText("Title"), "New");
  await user.type(screen.getByLabelText("Author"), "Other");
  await user.tab();
  expect(values()).toEqual({ title: "New", author: "Patti Smith" });
});

test("Combobox keeps matching labels distinct by value and submits the chosen ID", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <form aria-label="Invoice">
      <Combobox
        name="customer"
        aria-label="Customer"
        items={[
          "Guest",
          { value: "c-11", label: "Forma", description: "Manila" },
          { value: "c-24", label: "Forma", description: "Cebu" },
        ]}
        defaultValue="c-11"
        onValueChange={change}
      />
    </form>,
  );
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Customer" });
  expect(input.value).toBe("Forma");
  expect(values()).toEqual({ customer: "c-11" });
  await user.tab();
  await user.keyboard("{ArrowDown}");
  await user.click(await screen.findByRole("option", { name: "Forma", description: "Cebu" }));
  expect(input.value).toBe("Forma");
  expect(change.mock.calls[0][0]).toBe("c-24");
  expect(values()).toEqual({ customer: "c-24" });
  await user.keyboard("{ArrowDown}");
  await user.click(await screen.findByRole("option", { name: "Guest" }));
  expect(values()).toEqual({ customer: "Guest" });
});

test("segments act as a single radio group and skip unavailable options", async () => {
  const user = userEvent.setup();
  render(
    <form aria-label="Schedule">
      <SegmentedControl
        name="period"
        aria-label="Period"
        defaultValue="day"
        options={[
          { label: "Day", value: "day" },
          { label: "Week", value: "week", disabled: true },
          { label: "Month", value: "month" },
        ]}
      />
    </form>,
  );
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("radio", { name: "Month", checked: true })).toBe(document.activeElement);
  expect(values()).toEqual({ period: "month" });
});

test("manual tabs move focus before selecting the next panel", async () => {
  const user = userEvent.setup();
  render(
    <Tabs
      aria-label="Library"
      activateOnFocus={false}
      items={[
        { label: "Current", value: "current", content: "The Creative Act" },
        { label: "Finished", value: "finished", content: "Just Kids" },
      ]}
    />,
  );
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Finished", selected: false })).toBe(document.activeElement);
  expect(screen.getByRole("tabpanel", { name: "Current" }).textContent).toBe("The Creative Act");
  await user.keyboard("{Enter}");
  expect(screen.getByRole("tabpanel", { name: "Finished" }).textContent).toBe("Just Kids");
});

test("Calendar bounds include both endpoints and skip unavailable days", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <Calendar min="2028-02-27" max="2028-02-29" defaultValue="2028-02-27" onValueChange={change} />,
  );
  await user.click(screen.getByText("26"));
  expect(change).not.toHaveBeenCalled();
  await user.click(screen.getByText("29"));
  expect(change).toHaveBeenCalledWith("2028-02-29");
  expect(screen.getByText("29").closest("td")?.getAttribute("aria-selected")).toBe("true");
  await user.click(screen.getByText("27"));
  expect(change).toHaveBeenLastCalledWith("2028-02-27");
});

test("DateField preserves the input ref and native submission rules", () => {
  const ref = createRef<HTMLInputElement>();
  render(
    <form aria-label="Deadlines">
      <DateField ref={ref} aria-label="Issue" name="issue" defaultValue="2028-02-29" readOnly />
      <DateField aria-label="Due" name="due" defaultValue="2028-03-01" disabled />
    </form>,
  );
  expect(ref.current).toBe(screen.getByLabelText("Issue"));
  expect(values()).toEqual({ issue: "2028-02-29" });
  for (const trigger of screen.getAllByRole("button", { name: "Choose date" })) {
    expect(trigger.hasAttribute("disabled")).toBe(true);
  }
});
