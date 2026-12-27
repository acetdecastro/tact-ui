"use client";

import { useState } from "react";
import { DayPicker, type Matcher } from "react-day-picker";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons.js";
import { cn } from "../lib/utils.js";

export interface CalendarProps {
  /** Calendar dates use YYYY-MM-DD throughout, without a time or offset. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  today?: string;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
}

function date(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return;
  const parsed = new Date(value);
  if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value) return parsed;
}

function localToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" });

function Chevron({ orientation }: { orientation?: string }) {
  return orientation === "left" ? <ChevronLeftIcon size={16} /> : <ChevronRightIcon size={16} />;
}

export function Calendar({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  today,
  disabled,
  className,
  "aria-label": label = "Calendar",
}: CalendarProps) {
  const [selection, setSelection] = useState(defaultValue);
  const start = date(min);
  const end = date(max);
  const current = date(today) ?? localToday();
  const selected = date(value ?? selection);
  const blocked: Matcher[] = [];
  if (start) blocked.push({ before: start });
  if (end) blocked.push({ after: end });
  return (
    <DayPicker
      mode="single"
      required
      aria-label={label}
      role="application"
      className={cn("tact-calendar", className)}
      timeZone="UTC"
      today={current}
      defaultMonth={selected ?? current}
      startMonth={start}
      endMonth={end}
      selected={selected}
      disabled={disabled ? true : blocked}
      disableNavigation={disabled}
      labels={{
        labelDayButton: (day, modifiers) =>
          [dayLabel.format(day), modifiers.today && "today", modifiers.selected && "selected"]
            .filter(Boolean)
            .join(", "),
      }}
      onSelect={(day) => {
        const next = day.toISOString().slice(0, 10);
        if (value === undefined) setSelection(next);
        onValueChange?.(next);
      }}
      components={{ Chevron }}
    />
  );
}
