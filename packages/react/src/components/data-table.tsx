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
type Column = {
  name: string;
  sourceIndex: number;
  resizable: boolean;
};
type Layout = { pinned?: string; sequence: Column[] };
const sourceOrder: readonly string[] = [];
const LayoutContext = createContext<Layout | null>(null);
// A controlled width update can replace the callback without changing any rows.
const ResizeContext = createContext<DataTableProps["onColumnResize"]>(undefined);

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
  const canResize = Boolean(onColumnResize);
  const layout = useMemo(() => {
    if (stacked) return null;
    const source = new Map(columns.map((name, index) => [name, index]));
    const pin = pinned && source.has(pinned) ? pinned : undefined;
    const allowed = resizable && new Set(resizable);
    const sequence: Column[] = [];
    for (const name of new Set([...(pin ? [pin] : []), ...order, ...columns])) {
      const sourceIndex = source.get(name);
      if (sourceIndex !== undefined) {
        sequence.push({ name, sourceIndex, resizable: canResize && (!allowed || allowed.has(name)) });
      }
    }
    return { pinned: pin, sequence };
  }, [stacked, columns, pinned, order, resizable, canResize]);
  return (
    <TableContainer
      ref={viewport}
      aria-label={`${props["aria-label"]} columns`}
      className={layout?.pinned ? "tact-data-pinned" : "tact-data-fit"}
    >
      <LayoutContext.Provider value={layout}>
        <ResizeContext.Provider value={onColumnResize}>
          <Table {...props} data-density={stacked ? undefined : density} />
        </ResizeContext.Provider>
      </LayoutContext.Provider>
    </TableContainer>
  );
}

function Grip({ name }: { name: string }) {
  const resize = useContext(ResizeContext);
  const drag = useRef({ x: 0, unit: 1 });
  if (!resize) return null;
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
  const layout = useContext(LayoutContext);
  if (!layout) return <TableRow {...props}>{children}</TableRow>;
  const { sequence, pinned } = layout;
  const cells = Children.toArray(children);
  if (cells.length !== sequence.length) return <TableRow {...props}>{children}</TableRow>;
  let last = sequence.length - 1;
  while (last >= 0) {
    const cell = cells[sequence[last].sourceIndex];
    if (isValidElement<{ hidden?: boolean }>(cell) && !cell.props.hidden) break;
    last--;
  }
  return (
    <TableRow {...props}>
      {sequence.map(({ name, sourceIndex, resizable }, index) => {
        const cell = cells[sourceIndex];
        if (!isValidElement<Record<string, unknown>>(cell)) return cell;
        const attributes: Record<string, ReactNode> = {
          "data-column": name,
          "data-pinned": name === pinned || undefined,
        };
        if (resizable && index < last && !cell.props.hidden) {
          attributes["data-resizable"] = true;
          if (cell.type === TableHead || cell.type === TableSortHead) {
            attributes.resizeHandle = <Grip name={name} />;
          }
        }
        return cloneElement(cell, attributes);
      })}
    </TableRow>
  );
}
