"use client";
import { useState } from "react";
import { Button, CheckIcon, PlusIcon } from "@tact-ui/react";

export function SaveBook() {
  const [saved, setSaved] = useState(false);
  return (
    <Button
      aria-label="Save book"
      aria-pressed={saved}
      onClick={() => setSaved((value) => !value)}
      alternate={{
        when: saved,
        content: (
          <>
            <CheckIcon />
            Saved
          </>
        ),
      }}
    >
      <PlusIcon /> Save book
    </Button>
  );
}
