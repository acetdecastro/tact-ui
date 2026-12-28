"use client";
import { useState } from "react";
import { DateRangePicker } from "@tact-ui/react";

export function DateRangePickerExample() {
  const [value, setValue] = useState({ start: "2027-01-04", end: "2027-01-18" });
  return <DateRangePicker value={value} onValueChange={setValue} />;
}
