"use client";
import { useState } from "react";
import { BookOpenIcon, Button, Inline, ListRow, Stack } from "@tact-ui/react";

export function ListRowExample() {
  const [showAuthor, setShowAuthor] = useState(true);
  return (
    <Stack>
      <ListRow
        leading={<BookOpenIcon />}
        title="The Design of Everyday Things"
        description={<span style={{ visibility: showAuthor ? "visible" : "hidden" }}>Don Norman</span>}
        trailing="22 min"
      />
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
