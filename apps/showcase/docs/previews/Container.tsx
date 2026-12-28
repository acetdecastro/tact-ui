"use client";
import { useState } from "react";
import { Button, Container, Heading, Inline, Stack, Text } from "@tact-ui/react";

export function ContainerExample() {
  const [narrow, setNarrow] = useState(true);
  return (
    <Container size={narrow ? "sm" : "lg"}>
      <Stack>
        <Heading level={3}>Reading notes</Heading>
        <Text as="p">
          A daily habit starts with a book you want to open again tomorrow. Give each page enough room to
          breathe.
        </Text>
        <Inline style={{ justifyContent: "center" }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setNarrow(!narrow)}
            alternate={{ when: narrow, content: "Widen column" }}
          >
            Narrow column
          </Button>
          <Text size="label" tone="muted" style={{ minWidth: "5ch" }}>
            {narrow ? "Small" : "Large"}
          </Text>
        </Inline>
      </Stack>
    </Container>
  );
}
