"use client";
import { useState } from "react";
import { CommandPalette, Button, Stack } from "@tact-ui/react";

export function CommandPaletteExample() {
  const [message, setMessage] = useState("Choose a destination");
  return (
    <Stack>
      <CommandPalette
        trigger={<Button>Open commands</Button>}
        commands={["Overview", "Projects", "Tasks"].map((label) => ({
          id: label,
          label,
          onSelect: () => setMessage(label),
        }))}
      />
      <output>{message}</output>
    </Stack>
  );
}
