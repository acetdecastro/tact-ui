"use client";
import { Autocomplete, Field } from "@tact-ui/react";

export function AutocompleteExample() {
  return (
    <Field
      label="Book title"
      hint="Pick a suggestion or enter a new title."
      style={{ width: "min(100%, 21rem)" }}
    >
      <Autocomplete
        name="book"
        placeholder="Start typing a title"
        items={["The Creative Act", "The Design of Everyday Things", "Norwegian Wood", "Just Kids"]}
      />
    </Field>
  );
}
