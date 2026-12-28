"use client";
import { useState } from "react";
import { Button, Inline } from "@tact-ui/react";

export function InlineExample() {
  const [days, setDays] = useState(["Mon", "Wed", "Fri"]);
  return (
    <Inline gap="sm">
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
        <Button
          key={day}
          size="sm"
          variant="ghost"
          aria-pressed={days.includes(day)}
          onClick={() => setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day])}
        >
          {day}
        </Button>
      ))}
    </Inline>
  );
}
