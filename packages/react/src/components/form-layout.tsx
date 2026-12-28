import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { XIcon } from "../icons.js";
export function InputGroup({
  label,
  children,
  className,
  ...props
}: ComponentProps<"fieldset"> & { label: string }) {
  return (
    <fieldset className={cn("tact-input-group", className)} {...props}>
      <legend className="tact-label">{label}</legend>
      {children}
    </fieldset>
  );
}

export function FileUpload({
  label,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type" | "value" | "defaultValue"> & { label: ReactNode }) {
  return (
    <label className="tact-file tact-label">
      {label}
      <input {...props} type="file" className={cn("tact-input", className)} />
    </label>
  );
}

export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      aria-label={`Remove filter: ${label}`}
      onClick={onRemove}
    >
      {label}
      <XIcon size={16} />
    </Button>
  );
}
export function FilterBar({
  children,
  onClear,
  label = "Active filters",
  clearLabel = "Clear all",
}: {
  children: ReactNode;
  onClear: () => void;
  label?: string;
  clearLabel?: string;
}) {
  return (
    <fieldset className="tact-filter-bar" aria-label={label}>
      {children}
      <Button type="button" size="sm" variant="ghost" onClick={onClear}>
        {clearLabel}
      </Button>
    </fieldset>
  );
}
