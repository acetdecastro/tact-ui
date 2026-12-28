"use client";
import { SegmentedControl, Stack } from "@tact-ui/react";
import { useState } from "react";

export function SegmentedControlExample() {
  const [period, setPeriod] = useState("week");
  return (
    <Stack gap="sm" style={{ width: "min(100%, 17rem)" }}>
      <SegmentedControl
        aria-label="Reading period"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={period}
        onValueChange={setPeriod}
      />
      <output style={{ textAlign: "center" }}>
        {period === "day"
          ? "24 minutes"
          : period === "week"
            ? "2 hours, 15 minutes"
            : "8 hours, 40 minutes"}
      </output>
    </Stack>
  );
}
