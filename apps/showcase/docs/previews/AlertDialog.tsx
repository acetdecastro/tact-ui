"use client";
import { AlertDialog, Button, IconButton, Inline, PlusIcon, Stack } from "@tact-ui/react";
import { useState } from "react";

export function AlertDialogExample() {
  const [minutes, setMinutes] = useState(45);
  return (
    <Stack gap="sm">
      <Inline>
        <output>Daily goal · {minutes} min</output>
        <IconButton aria-label="Add 5 minutes" onClick={() => setMinutes(minutes + 5)}>
          <PlusIcon />
        </IconButton>
      </Inline>
      <AlertDialog
        trigger={<Button variant="secondary">Reset daily goal</Button>}
        title="Reset reading goal?"
        description="Your daily goal will return to 30 minutes. Your reading history will stay intact."
        confirmLabel="Reset goal"
        destructive
        onConfirm={() => setMinutes(30)}
      />
    </Stack>
  );
}
