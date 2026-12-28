// @vitest-environment jsdom
import {
  mergeSessions,
  initial,
  migrate,
  validDay,
  dayLabel,
  localDay,
} from "../apps/showcase/folio/reading";
import {
  Table,
  DataTable,
  DataTableRow,
  TableHeader,
  DownloadIcon,
  AvatarGroup,
  Timeline,
  Skeleton,
  EmptyState,
  TableRow,
  TableCell,
  TableHead,
  FilterBar,
  FilterChip,
  DateRangePicker,
  InlineEdit,
  MultiSelect,
  Sparkline,
  Trend,
} from "@tact-ui/react";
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
  expect(readEntries(JSON.stringify([{ ...row, date: "2024-02-29" }]))[0].day).toBe("2024-02-29");
  expect(() => readEntries(JSON.stringify([row, { ...row, date: "2025-02-29" }]))).toThrow();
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

test("date-only sessions migrate once and retain the leap day after midnight", () => {
  const today = localDay(new Date(2028, 2, 1, 0, 1));
  const data = migrate(initial, today);
  expect(data.sessions[2]).toEqual({ ...initial.sessions[2], day: "2028-02-29" });
  expect(dayLabel(data.sessions[2].day, today)).toBe("Yesterday");
  expect(migrate(data, "2028-03-02")).toEqual(data);
  expect(validDay("2027-02-29")).toBe(false);
});
test("native table cells preserve alignment, selection and sticky headers", () => {
  render(
    <Table stickyHeader>
      <thead>
        <TableRow>
          <TableHead align="center" scope="col">
            Cost
          </TableHead>
        </TableRow>
      </thead>
      <tbody>
        <TableRow selected>
          <TableCell align="end">12</TableCell>
        </TableRow>
      </tbody>
    </Table>,
  );
  expect(screen.getByRole("table").dataset.stickyHeader).toBe("true");
  expect(screen.getByRole("columnheader").dataset.align).toBe("center");
  expect(screen.getByRole("cell").dataset.align).toBe("end");
  expect(screen.getByRole("cell").closest("tr")?.dataset.selected).toBe("true");
});
test("filter actions distinguish clearing one from clearing all", async () => {
  const remove = vi.fn(),
    clear = vi.fn();
  render(
    <FilterBar onClear={clear}>
      <FilterChip label="Paid" onRemove={remove} />
    </FilterBar>,
  );
  await userEvent.click(screen.getByRole("button", { name: /Remove.*Paid/ }));
  expect(remove).toHaveBeenCalledOnce();
  expect(clear).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
  expect(clear).toHaveBeenCalledOnce();
});

test("timelines keep caller order and machine-readable dates", () => {
  render(
    <Timeline
      aria-label="Activity"
      items={[
        { id: "a", title: "Payment", time: "Today", dateTime: "2027-05-16" },
        { id: "b", title: "Issued" },
      ]}
    />,
  );
  const rows = screen.getAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual(["PaymentToday", "Issued"]);
  expect(rows[0].querySelector("time")?.dateTime).toBe("2027-05-16");
});
test("avatar groups hide empty rosters and expose overflow only when needed", () => {
  const members = [
    { id: "1", name: "Mia Santos" },
    { id: "2", name: "Theo Tan" },
  ];
  const view = render(<AvatarGroup members={[]} />);
  expect(screen.queryByRole("group")).toBeNull();
  view.rerender(<AvatarGroup members={members} max={1} />);
  expect(screen.getAllByRole("img")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "+1 · Show all 2 members" }).textContent).toBe("+1");
  view.rerender(<AvatarGroup members={members} />);
  expect(screen.getAllByRole("img")).toHaveLength(2);
  expect(screen.queryByRole("button")).toBeNull();
});
test("loading, unavailable and recovery states expose semantics", () => {
  const view = render(<EmptyState state="loading" title="Opening" />);
  expect(
    view.container.querySelector('[aria-busy="true"] [data-shape="block"]')?.getAttribute("aria-hidden"),
  ).toBe("true");
  view.rerender(
    <EmptyState state="unavailable" title="Unavailable">
      <button type="button">Retry</button>
    </EmptyState>,
  );
  expect(screen.getByRole("alert").textContent).toContain("Retry");
  view.rerender(<Skeleton shape="circle" />);
  expect(view.container.querySelector("[data-shape=circle]")?.getAttribute("aria-hidden")).toBe("true");
});
test("Folio reconciles changes without resurrecting removed sessions", () => {
  const before = initial.sessions;
  const newer = [{ ...before[0], author: "Updated" }, before[1]];
  const result = mergeSessions(before, [before[0], before[2]], newer);
  expect(result).toEqual([newer[0]]);
});

test("only interior visible columns get grips after reordering", () => {
  render(
    <DataTable
      aria-label="Scores"
      columns={["Name", "Score", "Rank"]}
      order={["Score", "Name", "Rank"]}
      onColumnResize={() => {}}
    >
      <TableHeader>
        <DataTableRow>
          <TableHead>Name</TableHead>
          <TableHead>Score</TableHead>
          <TableHead hidden>Rank</TableHead>
        </DataTableRow>
      </TableHeader>
    </DataTable>,
  );
  expect(screen.getAllByRole("button", { hidden: true })).toEqual([
    screen.getByRole("button", { name: "Adjust Score width" }),
  ]);
});
test("motion icons share a subscription until the last unmount", () => {
  const addEventListener = vi.fn();
  const removeEventListener = vi.fn();
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: true, addEventListener, removeEventListener })),
  );
  try {
    const first = render(<DownloadIcon motion />);
    const second = render(<DownloadIcon motion />);
    expect(addEventListener).toHaveBeenCalledTimes(1);
    first.unmount();
    expect(removeEventListener).not.toHaveBeenCalled();
    second.unmount();
    expect(removeEventListener).toHaveBeenCalledWith("change", addEventListener.mock.calls[0][1]);
  } finally {
    vi.unstubAllGlobals();
  }
});
