"use client";
import type { ComponentProps } from "react";
import { useScrollbarRef } from "../lib/use-scrollbar-ref.js";
import { cn } from "../lib/utils.js";

export function Sidebar({
  collapsed = false,
  className,
  ref,
  ...props
}: ComponentProps<"aside"> & { collapsed?: boolean }) {
  return (
    <aside
      ref={useScrollbarRef(ref)}
      data-collapsed={collapsed}
      className={cn("tact-sidebar tact-scrollbar", className)}
      {...props}
    />
  );
}
