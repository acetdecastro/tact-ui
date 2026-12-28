"use client";
import { DateField, Field, Stack } from "@tact-ui/react";
import { useState } from "react";

export function DateFieldExample() {
  const [due, setDue] = useState("2027-05-20");
  return (
    <Stack style={{ width: "min(100%, 18rem)" }}>
      <Field label="Due date">
        <DateField
          presets={[
            { label: "Today", days: 0 },
            { label: "Tomorrow", days: 1 },
            { label: "In a week", days: 7 },
          ]}
          name="due"
          value={due}
          onValueChange={setDue}
          today="2027-05-16"
        />
      </Field>
      <output>{due || "No deadline"}</output>
    </Stack>
  );
}
