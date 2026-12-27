"use client";
import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ChevronDownIcon, CheckIcon, XIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { Button, IconButton } from "./button.js";
import { DateField, type DateFieldProps } from "./date-field.js";
import { TextInput } from "./input.js";
import { Popover } from "./popover.js";
import { Checkbox } from "./toggles.js";
import { Label } from "./layout.js";
import type { SelectOption } from "./select.js";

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

export type DateRange = { start: string; end: string };
export interface DateRangePickerProps {
  presets?: DateFieldProps["presets"];
  value: DateRange;
  onValueChange: (value: DateRange) => void;
  label?: string;
  min?: string;
  max?: string;
  today?: string;
  disabled?: boolean;
  name?: string;
}
export function DateRangePicker({
  presets,
  value,
  onValueChange,
  label = "Date range",
  min,
  max,
  today,
  disabled,
  name,
}: DateRangePickerProps) {
  const invalid = Boolean(value.start && value.end && value.start > value.end);
  const error = useId();
  return (
    <InputGroup label={label} disabled={disabled}>
      <div className="tact-range">
        {(["start", "end"] as const).map((key) => {
          const first = key === "start";
          const title = first ? "Start date" : "End date";
          return (
            <div key={key}>
              <span className="tact-hint">{title}</span>
              <DateField
                presets={presets}
                aria-label={title}
                name={name ? `${name}.${key}` : undefined}
                calendarLabel={first ? "Choose start date" : "Choose end date"}
                disabled={disabled}
                aria-invalid={invalid}
                aria-describedby={invalid ? error : undefined}
                min={first ? min : value.start || min}
                max={first ? value.end || max : max}
                today={today}
                value={value[key]}
                onValueChange={(next) => onValueChange({ ...value, [key]: next })}
              />
            </div>
          );
        })}
      </div>
      {invalid && (
        <span className="tact-error" id={error} role="alert">
          End date must be on or after the start date.
        </span>
      )}
    </InputGroup>
  );
}

export interface MultiSelectProps {
  label: string;
  options: readonly SelectOption[];
  value: readonly string[];
  onValueChange: (next: string[]) => void;
  name?: string;
  disabled?: boolean;
}
export function MultiSelect({ label, options, value, onValueChange, name, disabled }: MultiSelectProps) {
  return (
    <>
      {name &&
        value.map((item) => (
          <input key={item} type="hidden" name={name} value={item} disabled={disabled} />
        ))}
      <Popover
        title={label}
        trigger={
          <Button disabled={disabled} variant="secondary">
            {label}
            {value.length ? ` (${value.length})` : ""}
            <ChevronDownIcon size={16} />
          </Button>
        }
      >
        <div className="tact-options tact-scrollbar">
          {options.map((option) => (
            <Label key={option.value} className="tact-label">
              <Checkbox
                checked={value.includes(option.value)}
                disabled={disabled || option.disabled}
                onCheckedChange={(checked) =>
                  onValueChange(
                    checked ? [...value, option.value] : value.filter((item) => item !== option.value),
                  )
                }
              />
              {option.label}
            </Label>
          ))}
          {!options.length && <span role="status">No options</span>}
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={!value.length || disabled}
          onClick={() =>
            onValueChange(value.filter((item) => options.some((o) => o.value === item && o.disabled)))
          }
        >
          Clear choices
        </Button>
      </Popover>
    </>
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

export function InlineEdit({
  label,
  value,
  onSave,
  maxLength,
  disabled,
}: {
  label: string;
  value: string;
  onSave: (value: string) => void;
  maxLength?: number;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setDraft(null);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  if (draft === null)
    return (
      <Button
        size="sm"
        disabled={disabled}
        variant="ghost"
        ref={trigger}
        aria-label={`Edit ${label}, ${value}`}
        onClick={() => setDraft(value)}
      >
        {value}
      </Button>
    );
  return (
    <form
      className="tact-edit"
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.trim() || disabled) return;
        if (draft.trim() !== value) onSave(draft.trim());
        close();
      }}
    >
      <TextInput
        aria-label={label}
        autoFocus
        value={draft}
        maxLength={maxLength}
        onValueChange={setDraft}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.stopPropagation();
            event.preventDefault();
            close();
          }
        }}
      />
      <IconButton type="submit" aria-label="Save edit" disabled={disabled || !draft.trim()}>
        <CheckIcon />
      </IconButton>
      <IconButton type="button" aria-label="Cancel edit" onClick={close}>
        <XIcon />
      </IconButton>
    </form>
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
