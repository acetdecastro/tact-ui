"use client";
import {
  AlertDialog,
  ArrowUpRightIcon,
  Autocomplete,
  Button,
  CalendarIcon,
  Dialog,
  EmptyState,
  Field,
  HistoryIcon,
  IconButton,
  LayeredBookIcon,
  Notice,
  NumberField,
  PlusIcon,
  SettingsIcon,
  TextInput,
  TrashIcon,
} from "@tact-ui/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Appearance } from "../components/Appearance";
import { Book } from "./Book";
import { Brand } from "./Brand";
import { books, initial, minuteError, readingStorageKey, type Session, useReading } from "./reading";

const nav = [
  ["Today", CalendarIcon],
  ["History", HistoryIcon],
] as const;

function Settings({
  goal,
  save,
  reset,
}: {
  goal: number;
  save: (value: number) => void;
  reset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  return (
    <Dialog
      title="Reading settings"
      open={open}
      onOpenChange={(next) => {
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
          save(minutes);
          setOpen(false);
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
        <Button type="submit">Save goal</Button>
      </form>
      <AlertDialog
        title="Reset reading data?"
        description="Replace this device’s reading history with three sample sessions and reset the daily goal to 30 minutes. This cannot be undone."
        trigger={<Button variant="ghost">Reset reading data</Button>}
        confirmLabel="Reset"
        destructive
        onConfirm={() => {
          reset();
          setOpen(false);
        }}
      />
    </Dialog>
  );
}

function LogReading({
  sessions,
  save,
}: {
  sessions: Session[];
  save: (session: Omit<Session, "id" | "time" | "day">) => void;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(books[0].title);
  const [error, setError] = useState({ title: "", minutes: "" });
  const known = books.find((b) => b.title === title.trim());
  const previous = sessions.find((session) => session.title === title.trim());
  const titles = Array.from(new Set([...books, ...sessions].map((book) => book.title)));
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setTitle(sessions[0]?.title ?? books[0].title);
          setError({ title: "", minutes: "" });
        }
      }}
      title="Log reading"
      trigger={
        <Button className="reader-log" size="lg">
          <PlusIcon size={24} />
          Log reading
        </Button>
      }
    >
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const minutes = Number(data.get("minutes"));
          const next = {
            title: title.trim() ? "" : "Enter a book title.",
            minutes: minuteError(minutes),
          };
          if (next.title || next.minutes) {
            setError(next);
            return;
          }
          save({
            ...known,
            title: title.trim(),
            author: known?.author || String(data.get("author") || "").trim(),
            minutes,
          });
          setOpen(false);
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
        <Button type="submit">Save session</Button>
      </form>
    </Dialog>
  );
}

type ReadingChange = { message: string; tone: "success" | "information"; before: Session[] };

export function Reader() {
  const [view, setView] = useState<"Today" | "History">("Today");
  const undo = useRef<HTMLButtonElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  const [{ sessions, goal }, saveReading, temporary] = useReading();
  const [change, setChange] = useState<ReadingChange | null>(null);
  // A local Undo must never replace a newer history saved in another tab.
  useEffect(() => {
    function clearUndo(event: StorageEvent) {
      if (event.key === null || event.key === readingStorageKey) setChange(null);
    }
    window.addEventListener("storage", clearUndo);
    return () => window.removeEventListener("storage", clearUndo);
  }, []);
  const total = sessions.reduce((sum, entry) => (entry.day === "Today" ? sum + entry.minutes : sum), 0);
  const today = view === "Today";
  function update(next: Session[], message: string, tone: ReadingChange["tone"]) {
    setChange({ message, tone, before: sessions });
    saveReading({ sessions: next, goal });
  }
  return (
    <>
      <header className="reader-head">
        <Brand />
        <nav aria-label="Reading">
          {nav.map(([name, Icon]) => (
            <Button
              key={name}
              variant="ghost"
              aria-current={view === name ? "page" : undefined}
              onClick={() => setView(name)}
            >
              <Icon size={24} />
              {name}
            </Button>
          ))}
        </nav>
        <div className="flex items-center gap-4 justify-end">
          <Settings
            goal={goal}
            save={(goal) => saveReading({ sessions, goal })}
            reset={() => {
              saveReading(initial);
              setChange(null);
              setView("Today");
            }}
          />
          <span className="reader-avatar">AD</span>
        </div>
      </header>
      <main id="main" className="reader-main">
        {today && (
          <section className="reader-hero" aria-label="Reading goal">
            <time dateTime="2027-01-04">Monday, January 4</time>
            <h1 aria-live="polite">{total} min</h1>
            <p>{total >= goal ? `Goal reached · ${goal} min today` : `of ${goal} min today`}</p>
            <div
              className="reader-progress"
              role="progressbar"
              aria-label="Daily reading"
              aria-valuemin={0}
              aria-valuenow={Math.min(goal, total)}
              aria-valuemax={goal}
              aria-valuetext={`${total} of ${goal} minutes`}
            >
              <Book progress={total / goal} />
            </div>
            <LogReading
              sessions={sessions}
              save={(entry) => {
                const id = sessions.reduce((max, session) => Math.max(max, session.id), 0) + 1;
                const clock = new Date(Date.UTC(2027, 0, 4, 14, 10 + id));
                update(
                  [
                    {
                      ...entry,
                      id,
                      time: clock.toLocaleTimeString("en-US", {
                        timeZone: "UTC",
                        hour: "numeric",
                        minute: "2-digit",
                      }),
                      day: "Today",
                    },
                    ...sessions,
                  ],
                  `${entry.minutes} min logged`,
                  "success",
                );
              }}
            />
          </section>
        )}
        <section className={today ? "reader-list" : "reader-list history"} aria-label="Reading sessions">
          <div className="reader-list-title">
            {today ? (
              <>
                <h2 ref={listTitle} tabIndex={-1}>
                  Recent sessions
                </h2>
                <Button variant="ghost" onClick={() => setView("History")}>
                  View all <ArrowUpRightIcon size={24} />
                </Button>
              </>
            ) : (
              <h1 ref={listTitle} tabIndex={-1}>
                History
              </h1>
            )}
          </div>
          <Notice
            className="reader-notice"
            tone={change?.tone}
            message={change?.message}
            action={
              change && (
                <Button
                  ref={undo}
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    saveReading({ sessions: change.before, goal });
                    setChange(null);
                    listTitle.current?.focus();
                  }}
                >
                  Undo
                </Button>
              )
            }
          />
          {temporary && (
            <Notice
              className="reader-notice"
              tone="warning"
              message="Storage is unavailable. Changes only last until you reload."
            />
          )}
          {!sessions.length && (
            <EmptyState
              icon={<LayeredBookIcon size={64} />}
              title="No reading sessions"
              description="Log a session to start your history."
            >
              {!today && <Button onClick={() => setView("Today")}>Back to Today</Button>}
            </EmptyState>
          )}
          <ul>
            {sessions.slice(0, today ? 3 : undefined).map((entry) => (
              <li key={entry.id}>
                {entry.cover ? (
                  <Image alt="" src={`/folio/${entry.cover}.svg`} width={70} height={94} unoptimized />
                ) : (
                  <span className="custom-cover" aria-hidden="true">
                    {entry.title[0]}
                  </span>
                )}
                <div className="session-copy">
                  <h3>{entry.title}</h3>
                  {entry.author && <p>{entry.author}</p>}
                </div>
                <span className="session-time">
                  {today
                    ? entry.day === "Today"
                      ? entry.time
                      : entry.day
                    : `${entry.day}, ${entry.time}`}
                </span>
                <strong>{entry.minutes} min</strong>
                {!today && (
                  <IconButton
                    aria-label={`Remove ${entry.title} session`}
                    onClick={(event) => {
                      if (event.detail === 0) requestAnimationFrame(() => undo.current?.focus());
                      update(
                        sessions.filter((item) => item.id !== entry.id),
                        "Session removed",
                        "information",
                      );
                    }}
                  >
                    <TrashIcon />
                  </IconButton>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
