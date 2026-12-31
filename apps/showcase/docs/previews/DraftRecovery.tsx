"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { Button, Field, Inline, Label, Notice, Stack, Switch, Textarea } from "@tact-ui/react";

function subscribe(refresh: () => void) {
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
  return () => {
    window.removeEventListener("online", refresh);
    window.removeEventListener("offline", refresh);
  };
}

export function DraftRecovery({
  save,
  disconnected = false,
}: {
  save(draft: string): Promise<void>;
  disconnected?: boolean;
}) {
  const connected = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  const offline = disconnected || !connected;
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<"idle" | "saving" | "failed" | "saved">("idle");
  const pending = result === "saving";

  async function submit() {
    if (offline || pending || !draft.trim()) return;
    setResult("saving");
    try {
      await save(draft);
      setResult("saved");
    } catch {
      setResult("failed");
    }
  }

  return (
    <Stack>
      <Field label="Project note">
        <Textarea
          value={draft}
          readOnly={pending}
          placeholder="What changed today?"
          onValueChange={(value) => {
            setDraft(value);
            setResult("idle");
          }}
        />
      </Field>
      <Notice
        tone={offline ? "warning" : result === "failed" ? "error" : "success"}
        message={
          offline
            ? "You’re offline. Keep this page open to retain your draft."
            : result === "failed"
              ? "Couldn’t save. Your note is still here."
              : result === "saved" && "Note saved."
        }
      />
      <Inline>
        <Button
          onClick={submit}
          loading={pending}
          focusableWhenDisabled={pending || result === "saved"}
          disabled={offline || !draft.trim() || result === "saved"}
          alternate={{ when: result === "failed", content: "Retry save" }}
        >
          Save note
        </Button>
      </Inline>
    </Stack>
  );
}

export default function RecoveryExample() {
  const [offline, setOffline] = useState(false);
  const firstAttempt = useRef(true);
  return (
    <Stack style={{ width: "min(100%, 26rem)" }}>
      <Label style={{ display: "flex", alignItems: "center", gap: "var(--tact-space-3)" }}>
        <Switch checked={offline} onCheckedChange={setOffline} />
        Simulate offline
      </Label>
      <DraftRecovery
        disconnected={offline}
        save={async () => {
          if (firstAttempt.current) {
            firstAttempt.current = false;
            throw new Error("Sample request failed");
          }
        }}
      />
    </Stack>
  );
}
