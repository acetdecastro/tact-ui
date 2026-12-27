"use client";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Table, TableHead, TableRow } from "./data.js";
import { TableContainer, TableSortHead } from "./table.js";

export interface DataTableProps extends ComponentProps<typeof Table> {
  "aria-label": string;
  /** Names in source order, including hidden cells. */
  columns: readonly string[];
  order?: readonly string[];
  pinned?: string;
  density?: "regular" | "compact";
  resizable?: readonly string[];
  /** Signed change in percentage points of table width. */
  onColumnResize?: (column: string, delta: number) => void;
}
type Layout = Pick<DataTableProps, "columns" | "order" | "pinned" | "resizable" | "onColumnResize">;
const Context = createContext<Layout | null>(null);

export function DataTable({
  columns,
  order = [],
  pinned,
  density = "regular",
  resizable,
  onColumnResize,
  ...props
}: DataTableProps) {
  const viewport = useRef<HTMLElement>(null);
  const [stacked, setStacked] = useState(false);
  // Stacked layouts use source order so the reading order matches the mobile design.
  useLayoutEffect(() => {
    const box = viewport.current;
    const table = box?.querySelector("table");
    if (!box || !table) return;
    const sync = () => setStacked(getComputedStyle(table).display !== "table");
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(box);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);
  const pin = !stacked && pinned && columns.includes(pinned) ? pinned : undefined;
  const sequence = [...new Set([...(pin ? [pin] : []), ...order, ...columns])].filter((name) =>
    columns.includes(name),
  );
  return (
    <TableContainer
      ref={viewport}
      aria-label={`${props["aria-label"]} columns`}
      className={pin ? "tact-data-pinned" : "tact-data-fit"}
    >
      <Context.Provider
        value={stacked ? null : { columns, order: sequence, pinned: pin, resizable, onColumnResize }}
      >
        <Table {...props} data-density={stacked ? undefined : density} />
      </Context.Provider>
    </TableContainer>
  );
}

function Grip({ name, resize }: { name: string; resize: NonNullable<Layout["onColumnResize"]> }) {
  const drag = useRef({ x: 0, unit: 1 });
  return (
    <button
      type="button"
      className="tact-grip"
      aria-label={`Adjust ${name} width`}
      aria-description="Drag or use the left and right arrow keys."
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        resize(
          name,
          (event.key === "ArrowRight" ? 1 : -1) * (event.currentTarget.matches(":dir(rtl)") ? -1 : 1),
        );
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        const target = event.currentTarget;
        target.setPointerCapture(event.pointerId);
        drag.current = {
          x: event.clientX,
          unit:
            ((target.closest("table")?.clientWidth || 100) / 100) *
            (target.matches(":dir(rtl)") ? -1 : 1),
        };
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const state = drag.current;
        const delta = Math.trunc((event.clientX - state.x) / state.unit);
        if (delta) {
          state.x += delta * state.unit;
          resize(name, delta);
        }
      }}
    />
  );
}

export function DataTableRow({ children, ...props }: ComponentProps<typeof TableRow>) {
  const layout = useContext(Context);
  const cells = Children.toArray(children);
  if (!layout || cells.length !== layout.columns.length)
    return <TableRow {...props}>{children}</TableRow>;
  const { columns, order, pinned, resizable, onColumnResize } = layout;
  return (
    <TableRow {...props}>
      {(order ?? columns).map((name) => {
        const cell = cells[columns.indexOf(name)];
        if (!isValidElement<Record<string, unknown>>(cell)) return cell;
        const attributes: Record<string, ReactNode> = {
          "data-column": name,
          "data-pinned": name === pinned || undefined,
        };
        if (
          (cell.type === TableHead || cell.type === TableSortHead) &&
          onColumnResize &&
          (!resizable || resizable.includes(name))
        ) {
          attributes.resizeHandle = <Grip name={name} resize={onColumnResize} />;
        }
        return cloneElement(cell, attributes);
      })}
    </TableRow>
  );
}
