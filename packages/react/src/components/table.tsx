"use client";

import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "../icons.js";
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
    if (!element || tabIndex !== undefined) return;
    if (props.children == null) {
      element.removeAttribute("tabindex");
      return;
    }
    const sync = () => {
      if (element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight) {
        element.tabIndex = 0;
      } else {
        element.removeAttribute("tabindex");
      }
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [tabIndex, props.children]);

  return (
    <section
      {...props}
      tabIndex={tabIndex}
      ref={viewport}
      className={cn("tact-table-container tact-scrollbar", className)}
    />
  );
}

export interface TableSortHeadProps extends Omit<ComponentProps<"th">, "aria-sort" | "children"> {
  children: string;
  direction?: "ascending" | "descending";
  onSort: () => void;
}

export function TableSortHead({ direction, onSort, children, ...props }: TableSortHeadProps) {
  return (
    <th scope="col" {...props} aria-sort={direction}>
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
    </th>
  );
}
