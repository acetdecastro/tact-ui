"use client";
import { useState } from "react";
import { Label, Stack, Switch } from "@tact-ui/react";

export function SwitchExample() {
  const [reminders, setReminders] = useState(false);
  const row = {
    display: "flex",
    gap: "var(--tact-space-2)",
    alignItems: "center",
    minHeight: "var(--tact-size-md)",
  };
  return (
    <Stack gap="none">
      <Label style={row}>
        <Switch checked={reminders} onCheckedChange={setReminders} /> Reading reminders
      </Label>
      <Label style={row}>
        <Switch disabled={!reminders} /> Remind me on weekends
      </Label>
    </Stack>
  );
}
