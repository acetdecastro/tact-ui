"use client";
import { useSave } from "../components/useSave";
import {
  AlertDialog,
  Button,
  Dialog,
  Field,
  IconButton,
  NumberField,
  SettingsIcon,
} from "@tact-ui/react";
import { useState } from "react";
import { FailureSimulator } from "../components/FailureSimulator";
import { Appearance } from "../components/Appearance";
import { minuteError } from "./reading";
export function Settings({
  goal,
  save,
  reset,
}: {
  goal: number;
  save: (value: number) => void;
  reset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const attempt = useSave("folio", () => setOpen(false));
  const [error, setError] = useState("");
  return (
    <Dialog
      title="Reading settings"
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          attempt.dismiss();
          return;
        }
        setOpen(next);
        if (next) setError("");
      }}
      trigger={
        <IconButton aria-label="Settings">
          <SettingsIcon size={24} />
        </IconButton>
      }
    >
      <Appearance />
      <form
        ref={attempt.bind}
        inert={attempt.pending}
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const minutes = Number(new FormData(event.currentTarget).get("goal"));
          const message = minuteError(minutes);
          if (message) {
            setError(message);
            return;
          }
          attempt.submit(() => {
            save(minutes);
            setOpen(false);
          });
        }}
      >
        <Field label="Daily goal in minutes" error={error}>
          <NumberField
            name="goal"
            min={1}
            max={1440}
            allowOutOfRange
            inputMode="numeric"
            defaultValue={goal}
            required
          />
        </Field>
        <Button loading={attempt.pending} type="submit">
          Save goal
        </Button>
      </form>
      {attempt.feedback}
      <AlertDialog
        title="Reset reading data?"
        description="Replace this device’s reading history with three sample sessions and reset the daily goal to 30 minutes. This cannot be undone."
        trigger={<Button variant="ghost">Reset reading data</Button>}
        confirmLabel="Reset"
        destructive
        onConfirm={() => {
          attempt.cancel();
          reset();
          setOpen(false);
        }}
      />
      <FailureSimulator product="folio" />
    </Dialog>
  );
}
