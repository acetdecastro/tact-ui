"use client";
import { Calendar, Stack } from "@tact-ui/react";
import { useState } from "react";

export function CalendarExample() {
  const [day, setDay] = useState("2027-02-13");
  return (
    <Stack style={{ width: "min(100%, 19rem)" }}>
      <Calendar
        aria-label="Invoice deadline"
        today="2027-01-30"
        min="2027-01-30"
        value={day}
        onValueChange={setDay}
      />
      <output>Due {day}</output>
    </Stack>
  );
}
