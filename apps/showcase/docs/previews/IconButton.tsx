"use client";
import { useState } from "react";
import { IconButton, Inline, PlusIcon, RotateCcwIcon } from "@tact-ui/react";

export function IconButtonExample() {
  const [books, setBooks] = useState(0);
  return (
    <Inline gap="sm">
      <IconButton variant="primary" aria-label="Add book" onClick={() => setBooks(books + 1)}>
        <PlusIcon />
      </IconButton>
      <output>
        {books} {books === 1 ? "book" : "books"}
      </output>
      <IconButton aria-label="Reset count" disabled={!books} onClick={() => setBooks(0)}>
        <RotateCcwIcon />
      </IconButton>
    </Inline>
  );
}
