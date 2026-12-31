"use client";

import { useRef, useState } from "react";
import { CalendarIcon } from "../icons.js";
import { Button, IconButton } from "./button.js";
import { Calendar } from "./calendar.js";
import { TextInput, type TextInputProps } from "./input.js";
import { Popover } from "./popover.js";

export type DateFieldProps = Pick<
  TextInputProps,
  | "ref"
  | "name"
  | "id"
  | "form"
  | "required"
  | "readOnly"
  | "disabled"
  | "className"
  | "aria-label"
  | "aria-labelledby"
  | "aria-describedby"
  | "aria-invalid"
  | "onValueChange"
> & {
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  today?: string;
  calendarLabel?: string;
  presets?: readonly { label: string; days: number }[];
};

export function DateField({
  presets,
  calendarLabel = "Choose date",
  today,
  min,
  max,
  ...props
}: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const field = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = () => field.current?.querySelector("input");
  function choose(day: string) {
    const control = input();
    if (!control || control.disabled || control.readOnly) return;
    // In WebKit, valueAsNumber = NaN restores the value attribute. Set the ISO
    // string (or "") through the native setter so React observes the input event.
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setValue?.call(control, day);
    control.dispatchEvent(new Event("input", { bubbles: true }));
    setOpen(false);
  }
  return (
    <div className="tact-date-field" ref={field}>
      <TextInput
        {...props}
        type="date"
        min={min}
        max={max}
        trailing={
          <Popover
            ref={panel}
            align="end"
            className="tact-date-panel"
            open={open}
            onOpenChange={(next) => {
              if (next) setSelected(input()?.value ?? "");
              setOpen(next);
            }}
            initialFocus={() =>
              panel.current?.querySelector<HTMLButtonElement>('td button[tabindex="0"]') ?? true
            }
            trigger={
              <IconButton aria-label={calendarLabel} disabled={props.disabled || props.readOnly}>
                <CalendarIcon />
              </IconButton>
            }
            title={calendarLabel}
          >
            <Calendar
              value={props.value ?? selected}
              min={min}
              max={max}
              today={today}
              onValueChange={choose}
            />
            {presets?.length ? (
              <div className="tact-date-presets">
                {presets.map(({ label, days }) => {
                  const now = new Date();
                  const base = today
                    ? Date.parse(today)
                    : Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
                  const target = new Date(base + days * 86400000);
                  if (!Number.isInteger(days) || !Number.isFinite(target.getTime())) return null;
                  const day = target.toISOString().slice(0, 10);
                  if ((min && day < min) || (max && day > max)) return null;
                  return (
                    <Button
                      key={label}
                      size="sm"
                      variant="secondary"
                      type="button"
                      onClick={() => choose(day)}
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
            ) : null}
            {!props.required && (
              <Button variant="ghost" type="button" onClick={() => choose("")}>
                Clear date
              </Button>
            )}
          </Popover>
        }
      />
    </div>
  );
}
