"use client";
import { useState } from "react";
import { Button, Field, Inline, Kbd, KbdGroup, Stack, Textarea } from "@tact-ui/react";

export function KbdExample() {
  const [note, setNote] = useState("A chapter before breakfast");
  const [result, setResult] = useState("");
  function countWords() {
    const count = note.match(/\S+/g)?.length ?? 0;
    setResult(`${count} ${count === 1 ? "word" : "words"}`);
  }
  return (
    <Stack style={{ width: "min(100%, 22rem)" }}>
      <Field label="Reading note">
        <Textarea
          rows={2}
          value={note}
          onValueChange={(value) => {
            setNote(value);
            setResult("");
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.key !== "Enter") return;
            if (event.ctrlKey || event.metaKey) {
              event.preventDefault();
              countWords();
            }
          }}
        />
      </Field>
      <Inline gap="sm">
        <Button variant="secondary" aria-keyshortcuts="Control+Enter Meta+Enter" onClick={countWords}>
          Count words
          <KbdGroup aria-hidden="true">
            <Kbd>Ctrl</Kbd>+<Kbd>Enter</Kbd>
          </KbdGroup>
        </Button>
        <output>{result}</output>
      </Inline>
    </Stack>
  );
}
