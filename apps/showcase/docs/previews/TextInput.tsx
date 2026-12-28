"use client";
import { Field, SearchIcon, Stack, TextInput } from "@tact-ui/react";
import { useState } from "react";

export function TextInputExample() {
  const [query, setQuery] = useState("");
  const books = ["Norwegian Wood", "The Creative Act"];
  const matches = books.filter((book) => book.toLowerCase().includes(query.toLowerCase().trim()));
  return (
    <Stack style={{ width: "min(100%, 21rem)" }}>
      <Field label="Search books">
        <TextInput
          type="search"
          leading={<SearchIcon size={16} />}
          clearable
          clearLabel="Clear book search"
          value={query}
          onValueChange={setQuery}
          placeholder="Book title"
        />
      </Field>
      <output>{matches.join(" · ") || "No books found"}</output>
    </Stack>
  );
}
