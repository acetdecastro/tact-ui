"use client";

import type { ComponentProps } from "react";
import { XIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { IconButton } from "./button.js";

export interface ActionBarProps extends ComponentProps<"fieldset"> {
  count: number;
  onClear: () => void;
  clearLabel?: string;
}

export function ActionBar({
  count,
  onClear,
  clearLabel = "Clear selection",
  children,
  className,
  "aria-label": label = "Selection actions",
  ...props
}: ActionBarProps) {
  return (
    <fieldset
      aria-label={label}
      {...props}
      className={cn("tact-action-bar", className)}
      hidden={count < 1}
      inert={count < 1}
    >
      <span className="tact-action-count" role="status" aria-atomic="true">
        <span key={count}>{count}</span> selected
      </span>
      <div className="tact-action-buttons">{children}</div>
      <IconButton size="sm" aria-label={clearLabel} onClick={onClear}>
        <XIcon size={16} />
      </IconButton>
    </fieldset>
  );
}
