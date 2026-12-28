"use client";
import { Avatar, Button, Collapsible, CollapsibleIndicator, Inline, Stack } from "@tact-ui/react";

export function CollapsibleExample() {
  return (
    <Collapsible
      defaultOpen
      trigger={
        <Button variant="ghost">
          <CollapsibleIndicator /> Project team
        </Button>
      }
    >
      <Stack gap="sm" style={{ padding: "var(--tact-space-3) var(--tact-space-4)" }}>
        {["Mia Santos", "Alex Reyes"].map((name) => (
          <Inline gap="sm" key={name}>
            <Avatar name={name} size="sm" aria-hidden="true" />
            {name}
          </Inline>
        ))}
      </Stack>
    </Collapsible>
  );
}
