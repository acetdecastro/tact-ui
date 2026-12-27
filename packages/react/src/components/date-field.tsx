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
};

export function DateField({ calendarLabel = "Choose date", today, min, max, ...props }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const field = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = () => field.current?.querySelector("input");
  function choose(day: string) {
    const control = input();
    if (!control || control.disabled || control.readOnly) return;
    // Use the native date setter so typed and picked dates follow the same form event path.
    control.valueAsNumber = day ? Date.parse(day) : Number.NaN;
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
