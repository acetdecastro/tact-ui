"use client";
import { useState } from "react";
import { Button, Divider, Inline, Stack, Text } from "@tact-ui/react";

export function DividerExample() {
  const [details, setDetails] = useState(true);
  return (
    <Stack style={{ alignSelf: "flex-start" }}>
      <Inline>
        <Text>Reading time</Text>
        <Button
          size="sm"
          variant="secondary"
          aria-expanded={details}
          onClick={() => setDetails(!details)}
          alternate={{ when: details, content: "Hide sessions" }}
        >
          Show sessions
        </Button>
      </Inline>
      {details && (
        <>
          <Divider />
          <Text tone="secondary">Morning · 10 min</Text>
          <Text tone="secondary">Afternoon · 14 min</Text>
        </>
      )}
    </Stack>
  );
}
