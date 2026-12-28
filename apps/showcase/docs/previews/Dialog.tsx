"use client";
import { Button, Dialog, DialogClose, Field, Inline, TextInput } from "@tact-ui/react";
import { useId, useRef, useState } from "react";

export function DialogExample() {
  const form = useId();
  const field = useRef(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Reading list");
  const [draft, setDraft] = useState(name);
  return (
    <Inline>
      <output>{name}</output>
      <Dialog
        title="Rename list"
        description="Only this list will change."
        trigger={<Button>Rename</Button>}
        size="sm"
        initialFocus={field}
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(name);
          setOpen(next);
        }}
        footer={
          <>
            <DialogClose variant="ghost">Cancel</DialogClose>
            <Button type="submit" form={form} disabled={!draft.trim()}>
              Save name
            </Button>
          </>
        }
      >
        <form
          id={form}
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setName(draft.trim());
            setOpen(false);
          }}
        >
          <Field label="List name">
            <TextInput ref={field} value={draft} onValueChange={setDraft} maxLength={60} />
          </Field>
        </form>
      </Dialog>
    </Inline>
  );
}
