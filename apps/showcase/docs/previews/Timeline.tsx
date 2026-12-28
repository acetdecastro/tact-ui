"use client";
import { useState } from "react";
import { Timeline, Button, Stack } from "@tact-ui/react";

export function TimelineExample() {
  const [paid, setPaid] = useState(false);
  return (
    <Stack>
      <Timeline
        aria-label="Invoice activity"
        items={[
          {
            id: "issued",
            title: "Invoice issued",
            time: "Jan 24",
            dateTime: "2027-01-24",
            detail: "Makati Press",
          },
          { id: "due", title: "Payment due", time: "Jan 29", dateTime: "2027-01-29" },
          ...(paid
            ? [{ id: "paid", title: "Payment received", time: "Jan 30", dateTime: "2027-01-30" }]
            : []),
        ]}
      />
      <Button onClick={() => setPaid(!paid)}>{paid ? "Undo" : "Mark as paid"}</Button>
    </Stack>
  );
}
