"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Field, Inline, Notice, Stack, Textarea } from "@tact-ui/react";

type Note = { text: string; version: string };
type Result = { status: "saved" | "conflict"; current: Note } | { status: "forbidden" };

export function ResolveEdits({ initial, save }: { initial: Note; save(change: Note): Promise<Result> }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial.text);
  const [review, setReview] = useState<Note>();
  const current = review ?? saved;
  const [state, setState] = useState<"editing" | "pending" | "failed" | "forbidden" | "saved">(
    "editing",
  );
  const field = useRef<HTMLTextAreaElement>(null);
  const latest = useRef<HTMLParagraphElement>(null);
  const pending = state === "pending";
  const blocked = state === "forbidden";
  const changed = draft.trim() && draft.trim() !== current.text;

  useEffect(() => {
    if (review) latest.current?.focus();
  }, [review]);

  return (
    <form
      style={{ width: "min(100%, 28rem)" }}
      onSubmit={async (event) => {
        event.preventDefault();
        if (!changed || pending || blocked) return;
        setState("pending");
        try {
          const result = await save({ text: draft.trim(), version: current.version });
          if (result.status === "forbidden") {
            setReview(undefined);
            setState("forbidden");
            field.current?.focus();
            return;
          }
          // A reply may have been lost after the server accepted this exact draft.
          if (result.status === "conflict" && result.current.text !== draft.trim()) {
            setReview(result.current);
            setState("editing");
          } else {
            setSaved(result.current);
            setReview(undefined);
            setDraft(result.current.text);
            setState("saved");
          }
        } catch {
          setState("failed");
        }
      }}
    >
      <Stack>
        {review && (
          <p ref={latest} tabIndex={-1} style={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
            <strong>Latest handoff note</strong>
            {"\n"}
            {current.text}
          </p>
        )}
        <Field
          label="Your handoff note"
          hint={
            review
              ? "Another host edited this note. Check both versions before replacing theirs."
              : "Visible to the next shift."
          }
        >
          <Textarea
            ref={field}
            value={draft}
            maxLength={500}
            readOnly={pending || blocked}
            onValueChange={(text) => {
              setState("editing");
              setDraft(text);
            }}
          />
        </Field>
        <Notice
          tone={state === "saved" ? "success" : "error"}
          message={
            blocked
              ? "Editing access ended. Copy your draft before leaving."
              : state === "failed"
                ? "Could not confirm the save. Your draft is here. Try again."
                : state === "saved" && "Handoff note saved."
          }
        />
        {!blocked && (
          <Inline gap="sm">
            <Button
              type="submit"
              loading={pending}
              disabled={!changed}
              focusableWhenDisabled={pending || state === "saved"}
            >
              {review ? "Replace latest note" : "Save note"}
            </Button>
            {review && (
              <Button
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={() => {
                  setSaved(current);
                  setDraft(current.text);
                  setReview(undefined);
                  setState("editing");
                  field.current?.focus();
                }}
              >
                Use latest note
              </Button>
            )}
          </Inline>
        )}
      </Stack>
    </form>
  );
}

export default function ResolveEditsExample() {
  const latest = useRef({ text: "Hold the terrace until six.", version: "2" });
  return (
    <ResolveEdits
      initial={{ text: "Hold the terrace.", version: "1" }}
      save={async (change) => {
        if (change.version !== latest.current.version)
          return { status: "conflict", current: latest.current };
        latest.current = { text: change.text, version: crypto.randomUUID() };
        return { status: "saved", current: latest.current };
      }}
    />
  );
}
