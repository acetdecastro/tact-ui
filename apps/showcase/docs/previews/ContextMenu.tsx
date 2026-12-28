"use client";
import { useState } from "react";
import { Button, ContextMenu, Stack, Menu } from "@tact-ui/react";

export function ContextMenuExample() {
  const [message, setMessage] = useState("Ready");
  const items = [
    { label: "Mark complete", onClick: () => setMessage("Completed") },
    { label: "Reopen", onClick: () => setMessage("Open") },
  ];
  return (
    <Stack>
      <ContextMenu
        trigger={
          <Button variant="secondary" onClick={() => setMessage("Opened")}>
            Review draft
          </Button>
        }
        items={items}
      />
      <Menu trigger={<Button variant="ghost">Actions</Button>} items={items} />
      <output>{message}</output>
    </Stack>
  );
}
