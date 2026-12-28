"use client";
import { Field, NumberField } from "@tact-ui/react";
import { useState } from "react";

export function NumberFieldExample() {
  const [goal, setGoal] = useState<number | null>(30);
  return (
    <Field
      label="Daily reading goal"
      hint={goal == null ? "Enter minutes" : `${goal * 7} minutes per week`}
      style={{ width: "min(100%, 15rem)" }}
    >
      <NumberField
        name="minutes"
        min={5}
        max={120}
        step={5}
        value={goal}
        onValueChange={setGoal}
        incrementLabel="Add five minutes"
        decrementLabel="Subtract five minutes"
      />
    </Field>
  );
}
