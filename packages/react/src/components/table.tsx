"use client";
import { useScrollbarRef } from "../lib/use-scrollbar-ref.js";

import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "../icons.js";
import type { TableAlignment } from "./data.js";
import { cn } from "../lib/utils.js";

export interface TableContainerProps extends ComponentProps<"section"> {
  "aria-label": string;
}

export function TableContainer({ className, ref, tabIndex, ...props }: TableContainerProps) {
  const viewport = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => viewport.current as HTMLElement, []);
  // A table that fits should not add an extra keyboard stop.
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const sync = () => {
      const max = element.scrollWidth - element.clientWidth;
      const offset = Math.abs(element.scrollLeft);
      element.toggleAttribute("data-overflow-start", max > 0 && offset > 0.5);
      element.toggleAttribute("data-overflow-end", max - offset > 0.5);
      if (tabIndex !== undefined) return;
      if (max > 0 || element.scrollHeight > element.clientHeight) element.tabIndex = 0;
      else element.removeAttribute("tabindex");
    };
    sync();
    element.addEventListener("scroll", sync, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    observer?.observe(element);
    for (const child of element.children) observer?.observe(child);
    return () => {
      element.removeEventListener("scroll", sync);
      observer?.disconnect();
    };
  }, [tabIndex]);

  return (
    <section
      {...props}
      tabIndex={tabIndex}
      ref={useScrollbarRef(viewport)}
      className={cn("tact-table-container tact-scrollbar", className)}
    />
  );
}

export interface TableSortHeadProps
  extends Omit<ComponentProps<"th">, "aria-sort" | "children" | "align"> {
  align?: TableAlignment;
  resizeHandle?: React.ReactNode;
  children: string;
  direction?: "ascending" | "descending";
  onSort: () => void;
}

export function TableSortHead({
  align,
  resizeHandle,
  direction,
  onSort,
  children,
  ...props
}: TableSortHeadProps) {
  return (
    <th data-align={align} scope="col" {...props} aria-sort={direction}>
      <span className="tact-table-sort-label">{children}</span>
      <button type="button" className="tact-table-sort" onClick={onSort}>
        {children}
        {direction ? (
          direction === "ascending" ? (
            <ArrowUpIcon size={16} />
          ) : (
            <ArrowDownIcon size={16} />
          )
        ) : (
          <ChevronsUpDownIcon className="tact-table-sort-hint" size={16} />
        )}
      </button>
      {resizeHandle}
    </th>
  );
}
