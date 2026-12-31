// @vitest-environment jsdom
import {
  DataTable,
  DataTableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableSortHead,
} from "@tact-ui/react/data-table";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

test("replacing a resize callback updates the grip without rerendering unchanged cells", () => {
  const columns = ["Title", "Score"];
  const Cell = vi.fn((props: ComponentProps<typeof TableCell>) => <TableCell {...props} />);
  const rows = (
    <>
      <TableHeader>
        <DataTableRow>
          <TableHead>Title</TableHead>
          <TableHead>Score</TableHead>
        </DataTableRow>
      </TableHeader>
      <TableBody>
        <DataTableRow>
          <Cell>Sea Glass</Cell>
          <Cell>24</Cell>
        </DataTableRow>
      </TableBody>
    </>
  );
  const table = (resize?: (name: string, delta: number) => void) => (
    <DataTable aria-label="Books" columns={columns} onColumnResize={resize}>
      {rows}
    </DataTable>
  );
  const first = vi.fn();
  const next = vi.fn();
  const view = render(table(first));
  const grip = screen.getByRole("button", { name: "Adjust Title width" });
  Cell.mockClear();
  view.rerender(table(next));
  fireEvent.keyDown(grip, { key: "ArrowRight" });
  expect(next).toHaveBeenCalledWith("Title", 1);
  expect(first).not.toHaveBeenCalled();
  expect(Cell).not.toHaveBeenCalled();
  view.rerender(table());
  expect(screen.queryByRole("button")).toBeNull();
  expect(view.container.querySelector("[data-resizable]")).toBeNull();
});

test("pinned and reordered columns share resize eligibility while each row controls visibility", () => {
  const columns = ["Title", "Score", "Year", "Rank"];
  const table = (resizable: string[]) => (
    <DataTable
      aria-label="Books"
      columns={columns}
      order={["Year", "Missing", "Year"]}
      pinned="Score"
      resizable={resizable}
      onColumnResize={() => {}}
    >
      <TableHeader>
        <DataTableRow>
          <TableHead>Title</TableHead>
          <TableSortHead onSort={() => {}}>Score</TableSortHead>
          <TableHead>Year</TableHead>
          <TableHead hidden>Rank</TableHead>
        </DataTableRow>
      </TableHeader>
      <TableBody>
        <DataTableRow>
          <TableCell>Sea Glass</TableCell>
          <TableCell>24</TableCell>
          <TableCell>2024</TableCell>
          <TableCell>1</TableCell>
        </DataTableRow>
        <DataTableRow>
          <TableCell colSpan={4}>Summary</TableCell>
        </DataTableRow>
      </TableBody>
    </DataTable>
  );
  const { container, rerender } = render(table(["Score", "Title", "Rank"]));
  const names = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector), (cell) => cell.dataset.column);
  expect(names("th")).toEqual(["Score", "Year", "Title", "Rank"]);
  expect(names("td[data-column]")).toEqual(names("th"));
  expect(names("[data-pinned]")).toEqual(["Score", "Score"]);
  expect(names("th[data-resizable]")).toEqual(["Score"]);
  expect(names("td[data-resizable]")).toEqual(["Score", "Title"]);
  expect(screen.getByRole("button", { name: "Adjust Score width" })).toBeTruthy();
  expect(screen.getByText("Summary").hasAttribute("data-column")).toBe(false);
  rerender(table(["Year"]));
  expect(names("[data-resizable]")).toEqual(["Year", "Year"]);
  expect(screen.getByRole("button", { name: "Adjust Year width" })).toBeTruthy();
});
