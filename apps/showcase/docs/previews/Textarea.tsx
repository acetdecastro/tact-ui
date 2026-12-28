"use client";
import { Field, Textarea } from "@tact-ui/react";
import { useState } from "react";

export function TextareaExample() {
  const [note, setNote] = useState("");
  return (
    <Field
      label="Reading note"
      hint={`${160 - note.length} characters remaining`}
      style={{ width: "min(100%, 21rem)" }}
    >
      <Textarea
        name="note"
        rows={3}
        maxLength={160}
        value={note}
        onValueChange={setNote}
        placeholder="What stayed with you?"
      />
    </Field>
  );
}
