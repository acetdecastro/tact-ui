"use client";
import { Button, FilterIcon, Inline, Label, Popover, PopoverClose, Switch } from "@tact-ui/react";
import { useRef, useState } from "react";

export function PopoverExample() {
  const [completed, setCompleted] = useState(false);
  const toggle = useRef<HTMLElement>(null);
  return (
    <Inline>
      <Popover
        title="Task filters"
        description="Changes apply immediately."
        initialFocus={toggle}
        trigger={
          <Button variant="secondary">
            <FilterIcon /> Filters
          </Button>
        }
      >
        <Label style={{ display: "flex", alignItems: "center", gap: "var(--tact-space-2)" }}>
          <Switch ref={toggle} checked={completed} onCheckedChange={setCompleted} />
          Show completed tasks
        </Label>
        <PopoverClose variant="primary">Done</PopoverClose>
      </Popover>
      <output style={{ minWidth: "10ch" }}>{completed ? "5 tasks" : "2 open tasks"}</output>
    </Inline>
  );
}
