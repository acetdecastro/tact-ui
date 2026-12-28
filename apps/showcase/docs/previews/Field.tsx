"use client";
import { useState } from "react";
import { Field, TextInput } from "@tact-ui/react";

export function FieldExample() {
  const [minutes, setMinutes] = useState("0");
  const valid = /^[1-9]\d*$/.test(minutes);
  return (
    <Field
      label="Reading time"
      hint="In minutes"
      error={valid ? undefined : "Enter a whole number greater than zero."}
    >
      <TextInput value={minutes} inputMode="numeric" onValueChange={setMinutes} required />
    </Field>
  );
}
