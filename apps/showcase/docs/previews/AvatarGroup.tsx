"use client";
import { useState } from "react";
import { AvatarGroup, Button, Stack } from "@tact-ui/react";

export function AvatarGroupExample() {
  const [expanded, setExpanded] = useState(false);
  return (
    <Stack>
      <AvatarGroup
        aria-label="Contributors"
        max={expanded ? 4 : 2}
        members={[
          { id: "a", name: "Alex Reyes" },
          { id: "b", name: "Mia Santos" },
          { id: "c", name: "Theo Tan" },
          { id: "d", name: "Jon Lim" },
        ]}
      />
      <Button variant="secondary" size="sm" onClick={() => setExpanded(!expanded)}>
        {expanded ? "Collapse" : "Expand"}
      </Button>
    </Stack>
  );
}
