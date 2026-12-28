"use client";
import { Select, Stack } from "@tact-ui/react";
import { useState } from "react";

export function SelectExample() {
  const [goal, setGoal] = useState("30");
  return (
    <Stack gap="sm">
      <Select
        aria-label="Daily goal"
        value={goal}
        onValueChange={setGoal}
        options={[
          {
            label: "Every day",
            options: [
              { label: "15 minutes", value: "15", description: "A short break" },
              { label: "30 minutes", value: "30", description: "One chapter" },
            ],
          },
          {
            label: "Long sessions",
            options: [
              { label: "60 minutes", value: "60" },
              { label: "Custom goal", value: "custom", disabled: true },
            ],
          },
        ]}
      />
      <output>Weekly goal · {Number(goal) * 7} min</output>
    </Stack>
  );
}
