"use client";
import { useSave } from "../components/useSave";
import {
  DateField,
  Autocomplete,
  Button,
  Dialog,
  Field,
  NumberField,
  PlusIcon,
  TextInput,
} from "@tact-ui/react";
import { useState } from "react";
import { validDay, books, minuteError, type Session } from "./reading";
export function LogSession({
  date,
  sessions,
  save,
}: {
  date: string;
  sessions: Session[];
  save: (session: Omit<Session, "id" | "time">) => void;
}) {
  const [open, setOpen] = useState(false);
  const attempt = useSave("folio", () => setOpen(false));
  const [title, setTitle] = useState(books[0].title);
  const [error, setError] = useState({ title: "", minutes: "", date: "" });
  const known = books.find((b) => b.title === title.trim());
  const previous = sessions.find((session) => session.title === title.trim());
  const titles = Array.from(new Set([...books, ...sessions].map((book) => book.title)));
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          attempt.dismiss();
          return;
        }
        setOpen(next);
        if (next) {
          setTitle(sessions[0]?.title ?? books[0].title);
          setError({ title: "", minutes: "", date: "" });
        }
      }}
      title="Log reading"
      trigger={
        <Button data-kubai-trigger className="reader-log" size="lg">
          <PlusIcon motion size={24} />
          Log reading
        </Button>
      }
    >
      <form
        ref={attempt.bind}
        inert={attempt.pending}
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const minutes = Number(data.get("minutes"));
          const day = String(data.get("day"));
          const next = {
            date: validDay(day) && day <= date ? "" : "Choose today or an earlier date.",
            title: title.trim() ? "" : "Enter a book title.",
            minutes: minuteError(minutes),
          };
          if (next.title || next.minutes || next.date) {
            setError(next);
            return;
          }
          attempt.submit(() => {
            save({
              ...known,
              day,
              title: title.trim(),
              author: known?.author || String(data.get("author") || "").trim(),
              minutes,
            });
            setOpen(false);
          });
        }}
      >
        <Field label="Book title" error={error.title}>
          <Autocomplete
            name="book"
            items={titles}
            required
            value={title}
            onValueChange={setTitle}
            maxLength={150}
            onFocus={(event) => event.currentTarget.select()}
          />
        </Field>
        {!known && (
          <Field label="Author (optional)">
            <TextInput
              key={previous?.title}
              name="author"
              defaultValue={previous?.author}
              maxLength={100}
            />
          </Field>
        )}
        <Field label="Minutes" error={error.minutes}>
          <NumberField
            name="minutes"
            allowOutOfRange
            min={1}
            max={1440}
            inputMode="numeric"
            placeholder="15"
            required
          />
        </Field>
        <Field label="Reading date" error={error.date}>
          <DateField
            presets={[
              { label: "Today", days: 0 },
              { label: "Yesterday", days: -1 },
              { label: "7 days ago", days: -7 },
            ]}
            name="day"
            max={date}
            today={date}
            defaultValue={date}
            required
          />
        </Field>
        <Button loading={attempt.pending} type="submit">
          Save session
        </Button>
      </form>
      {attempt.feedback}
    </Dialog>
  );
}
