"use client";
import { useState } from "react";
import { Button, Heading, Stack, Text } from "@tact-ui/react";

export function StackExample() {
  const [compact, setCompact] = useState(false);
  return (
    <Stack gap={compact ? "xs" : "lg"}>
      <Heading level={3}>Norwegian Wood</Heading>
      <Text tone="secondary">Haruki Murakami</Text>
      <Button variant="secondary" aria-pressed={compact} onClick={() => setCompact(!compact)}>
        Compact spacing
      </Button>
    </Stack>
  );
}
