"use client";
import { useState } from "react";
import { Button, Heading, Inline, Stack } from "@tact-ui/react";

export function HeadingExample() {
  const [large, setLarge] = useState(false);
  return (
    <Stack style={{ alignItems: "center" }}>
      <Heading
        level={3}
        size={large ? "display" : "title"}
        style={{ minHeight: "3.5rem", display: "grid", alignItems: "center", textAlign: "center" }}
      >
        Reading history
      </Heading>
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setLarge(!large)}
          alternate={{ when: large, content: "Use title size" }}
        >
          Use display size
        </Button>
      </Inline>
    </Stack>
  );
}
