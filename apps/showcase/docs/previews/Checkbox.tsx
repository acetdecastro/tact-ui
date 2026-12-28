"use client";
import { useState } from "react";
import { Checkbox, Label, Stack } from "@tact-ui/react";

export function CheckboxExample() {
  const [history, setHistory] = useState(true);
  const [notes, setNotes] = useState(false);
  const row = {
    display: "flex",
    gap: "var(--tact-space-2)",
    alignItems: "center",
    minHeight: "var(--tact-size-md)",
  };
  return (
    <Stack gap="none">
      <Label style={row}>
        <Checkbox
          checked={history && notes}
          indeterminate={history !== notes}
          onCheckedChange={(next) => {
            setHistory(next);
            setNotes(next);
          }}
        />{" "}
        All reading data
      </Label>
      <Label style={row}>
        <Checkbox checked={history} onCheckedChange={setHistory} /> Reading history
      </Label>
      <Label style={row}>
        <Checkbox checked={notes} onCheckedChange={setNotes} /> Session notes
      </Label>
      <Label style={row}>
        <Checkbox disabled /> Cover images unavailable
      </Label>
    </Stack>
  );
}
