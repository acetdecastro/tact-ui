"use client";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useMemo,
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
type Layout = Pick<DataTableProps, "pinned" | "resizable" | "onColumnResize"> & {
  columnIndex: ReadonlyMap<string, number>;
  sequence: string[];
};
const sourceOrder: readonly string[] = [];
const Context = createContext<Layout | null>(null);

export function DataTable({
  columns,
  order = sourceOrder,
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
    let previous = false;
    const sync = () => {
      const next = getComputedStyle(table).display !== "table";
      if (next === previous) return;
      previous = next;
      setStacked(next);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);
  const columnIndex = useMemo(() => new Map(columns.map((name, index) => [name, index])), [columns]);
  const pin = !stacked && pinned && columnIndex.has(pinned) ? pinned : undefined;
  const sequence = useMemo(
    () =>
      [...new Set([...(pin ? [pin] : []), ...order, ...columns])].filter((name) =>
        columnIndex.has(name),
      ),
    [pin, order, columns, columnIndex],
  );
  const layout = useMemo(
    () => (stacked ? null : { columnIndex, sequence, pinned: pin, resizable, onColumnResize }),
    [stacked, columnIndex, sequence, pin, resizable, onColumnResize],
  );
  return (
    <TableContainer
      ref={viewport}
      aria-label={`${props["aria-label"]} columns`}
      className={pin ? "tact-data-pinned" : "tact-data-fit"}
    >
      <Context.Provider value={layout}>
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
  if (!layout || cells.length !== layout.columnIndex.size)
    return <TableRow {...props}>{children}</TableRow>;
  const { columnIndex, sequence, pinned, resizable, onColumnResize } = layout;
  const ordered = sequence.map((name) => cells[columnIndex.get(name) ?? -1]);
  let last = ordered.length - 1;
  while (last >= 0) {
    const cell = ordered[last];
    if (isValidElement<{ hidden?: boolean }>(cell) && !cell.props.hidden) break;
    last--;
  }
  return (
    <TableRow {...props}>
      {ordered.map((cell, index) => {
        const name = sequence[index];
        if (!isValidElement<Record<string, unknown>>(cell)) return cell;
        const attributes: Record<string, ReactNode> = {
          "data-column": name,
          "data-pinned": name === pinned || undefined,
        };
        if (
          index < last &&
          !cell.props.hidden &&
          onColumnResize &&
          (!resizable || resizable.includes(name))
        ) {
          attributes["data-resizable"] = true;
          if (cell.type === TableHead || cell.type === TableSortHead) {
            attributes.resizeHandle = <Grip name={name} resize={onColumnResize} />;
          }
        }
        return cloneElement(cell, attributes);
      })}
    </TableRow>
  );
}
