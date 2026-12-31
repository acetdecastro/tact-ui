"use client";
import { useRef, useState } from "react";
import {
  Avatar,
  Button,
  Field,
  Inline,
  Label,
  ListRow,
  Notice,
  Stack,
  Switch,
  TextInput,
} from "@tact-ui/react";

type Profile = { name: string; digest: boolean };

export function ProfileSettings({
  initial,
  save,
}: {
  initial: Profile;
  save(profile: Profile): Promise<Profile>;
}) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const name = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<"editing" | "saving" | "saved" | "failed">("editing");
  const pending = result === "saving";
  const dirty = draft.name !== saved.name || draft.digest !== saved.digest;

  function edit(next: Partial<Profile>) {
    setResult("editing");
    setDraft({ ...draft, ...next });
  }

  return (
    <form
      style={{ width: "min(100%, 26rem)" }}
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending || !dirty || !draft.name.trim()) return;
        setResult("saving");
        try {
          const profile = await save({ ...draft, name: draft.name.trim() });
          setSaved(profile);
          setDraft(profile);
          setResult("saved");
        } catch {
          setResult("failed");
        }
      }}
    >
      <Stack>
        <ListRow
          leading={<Avatar name={saved.name} aria-hidden="true" size="lg" />}
          title={saved.name}
          description={saved.digest ? "Weekly email enabled" : "Weekly email off"}
        />
        <Field label="Display name" error={!draft.name.trim() && "Enter a display name."}>
          <TextInput
            ref={name}
            value={draft.name}
            required
            maxLength={80}
            readOnly={pending}
            autoComplete="name"
            onValueChange={(name) => edit({ name })}
          />
        </Field>
        <Label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--tact-space-3)",
            minHeight: "var(--tact-size-md)",
          }}
        >
          <Switch
            checked={draft.digest}
            disabled={pending}
            onCheckedChange={(digest) => edit({ digest })}
          />
          Email me a weekly summary
        </Label>
        <Inline gap="sm">
          <Button
            type="submit"
            loading={pending}
            focusableWhenDisabled={pending || result === "saved"}
            disabled={!dirty || !draft.name.trim()}
          >
            Save changes
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!dirty || pending}
            onClick={() => {
              edit(saved);
              name.current?.focus();
            }}
          >
            Discard
          </Button>
        </Inline>
        <Notice
          tone={result === "failed" ? "error" : "success"}
          message={
            result === "failed"
              ? "Couldn’t save. Your edits are still here. Try again."
              : result === "saved" && "Profile saved."
          }
        />
      </Stack>
    </form>
  );
}

export default function ProfileExample() {
  return (
    <ProfileSettings initial={{ name: "Mia Santos", digest: true }} save={async (profile) => profile} />
  );
}
