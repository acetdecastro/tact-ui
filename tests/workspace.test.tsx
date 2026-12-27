// @vitest-environment jsdom
import { DateRangePicker, InlineEdit, MultiSelect, Sparkline, Trend } from "@tact-ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { readEntries } from "../apps/showcase/folio/HistoryImport";
import { filterRows, defaults, invoices } from "../apps/showcase/ledger/data";
afterEach(cleanup);

test("a range constrains the two native inputs and preserves repeated values", () => {
  render(
    <form aria-label="filters">
      <DateRangePicker
        name="period"
        value={{ start: "2028-02-29", end: "2028-03-01" }}
        onValueChange={() => {}}
      />
      <MultiSelect
        label="Teams"
        name="team"
        value={["a", "b"]}
        options={[
          { label: "A", value: "a" },
          { label: "B", value: "b" },
        ]}
        onValueChange={() => {}}
      />
    </form>,
  );
  const data = new FormData(screen.getByRole<HTMLFormElement>("form"));
  expect(data.getAll("team")).toEqual(["a", "b"]);
  expect(data.get("period.start")).toBe("2028-02-29");
  expect(screen.getByLabelText<HTMLInputElement>("End date").min).toBe("2028-02-29");
});
test("date boundaries include payment day even if issued earlier", () => {
  const rows = [{ ...invoices[0], paid: "2027-02-04" }];
  const range = { ...defaults, start: "2027-02-04", end: "2027-02-04" };
  expect(filterRows(rows, range)).toHaveLength(0);
  expect(filterRows(rows, { ...range, status: "Paid" })).toHaveLength(1);
});
test("import rejects a partially valid file without changing any sessions", () => {
  const row = { title: "Book", minutes: 8 };
  expect(readEntries(JSON.stringify([row]))).toEqual([{ ...row, author: "" }]);
  for (const minutes of [0, -1, 1441, 0.5, "9"])
    expect(() => readEntries(JSON.stringify([row, { ...row, minutes }]))).toThrow();
});
test("inline editor rejects whitespace and Escape cancels", async () => {
  const save = vi.fn();
  const user = userEvent.setup();
  render(<InlineEdit label="name" value="Draft" onSave={save} />);
  await user.click(screen.getByRole("button"));
  await user.clear(screen.getByRole("textbox"));
  await user.keyboard("  {Enter}{Escape}");
  expect(save).not.toHaveBeenCalled();
  expect(screen.getByRole("button").textContent).toBe("Draft");
});
test("flat and single-point charts stay finite", () => {
  const { container } = render(
    <>
      <Sparkline label="Flat" values={[0, 0]} />
      <Sparkline label="Single" values={[-3]} />
      <Trend label="vs last month" change={0} />
    </>,
  );
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  expect(screen.getByText("No change vs last month")).toBeTruthy();
});
