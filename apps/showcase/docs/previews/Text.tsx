"use client";
import { useState } from "react";
import { Button, Inline, Stack, Text } from "@tact-ui/react";

export function TextExample() {
  const [showAuthor, setShowAuthor] = useState(true);
  return (
    <Stack gap="sm">
      <Text size="caption" tone="muted">
        Now reading
      </Text>
      <Text as="p">The Design of Everyday Things</Text>
      <Text
        as="small"
        size="label"
        tone="secondary"
        style={{ visibility: showAuthor ? "visible" : "hidden" }}
      >
        Don Norman
      </Text>
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAuthor(!showAuthor)}
          alternate={{ when: showAuthor, content: "Hide author" }}
        >
          Show author
        </Button>
      </Inline>
    </Stack>
  );
}
