"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import {
  ArrowUpRightIcon,
  Button,
  CalendarIcon,
  Dialog,
  Field,
  HistoryIcon,
  IconButton,
  LayeredBookIcon,
  PlusIcon,
  SettingsIcon,
  TextInput,
  TrashIcon,
} from "@tact-ui/react";
import { Appearance } from "../components/Appearance";
import { Book } from "./Book";
import { Brand } from "./Brand";

const books = [
  { title: "The Creative Act", author: "Rick Rubin", cover: "creative" },
  { title: "Norwegian Wood", author: "Haruki Murakami", cover: "wood" },
  { title: "The Design of Everyday Things", author: "Don Norman", cover: "design" },
];
type Session = {
  id: number;
  title: string;
  author: string;
  cover?: string;
  minutes: number;
  time: string;
  day: string;
};
const initial: Session[] = [
  { ...books[0], id: 3, minutes: 14, time: "2:10 PM", day: "Today" },
  { ...books[1], id: 2, minutes: 10, time: "8:30 AM", day: "Today" },
  { ...books[2], id: 1, minutes: 22, time: "6:15 PM", day: "Yesterday" },
];
const nav = [
  ["Today", CalendarIcon],
  ["History", HistoryIcon],
] as const;
function minuteError(value: number) {
  return Number.isInteger(value) && value > 0 && value <= 1440
    ? ""
    : "Enter a whole number from 1 to 1,440.";
}

function Settings({ goal, save }: { goal: number; save: (value: number) => void }) {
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
          <TextInput name="goal" type="number" min={1} max={1440} defaultValue={goal} required />
        </Field>
        <Button type="submit">Save goal</Button>
      </form>
    </Dialog>
  );
}

function LogReading({ save }: { save: (session: Omit<Session, "id" | "time" | "day">) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(books[0].title);
  const [error, setError] = useState({ title: "", minutes: "" });
  const known = books.find((b) => b.title === title.trim());
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setError({ title: "", minutes: "" });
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
          <TextInput
            name="book"
            list="reading-books"
            required
            value={title}
            onValueChange={setTitle}
            maxLength={150}
            onFocus={(event) => event.currentTarget.select()}
          />
        </Field>
        <datalist id="reading-books">
          {books.map((book) => (
            <option value={book.title} key={book.title} />
          ))}
        </datalist>
        {!known && (
          <Field label="Author (optional)">
            <TextInput name="author" maxLength={100} />
          </Field>
        )}
        <Field label="Minutes" error={error.minutes}>
          <TextInput
            type="number"
            name="minutes"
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

export function Reader() {
  const [view, setView] = useState<"Today" | "History">("Today");
  const undo = useRef<HTMLButtonElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  const [sessions, setSessions] = useState(initial);
  const [goal, setGoal] = useState(30);
  const [change, setChange] = useState<{ message: string; before: Session[] } | null>(null);
  const total = sessions.reduce((sum, entry) => (entry.day === "Today" ? sum + entry.minutes : sum), 0);
  const today = view === "Today";
  function update(next: Session[], message: string) {
    setChange({ message, before: sessions });
    setSessions(next);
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
          <Settings goal={goal} save={setGoal} />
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
              save={(entry) => {
                const id = (sessions[0]?.id ?? 0) + 1;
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
          <div role="status">
            {change && (
              <div className="reader-notice">
                {change.message}
                <Button
                  ref={undo}
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSessions(change.before);
                    setChange(null);
                    listTitle.current?.focus();
                  }}
                >
                  Undo
                </Button>
              </div>
            )}
          </div>
          {!sessions.length && (
            <div className="reader-empty">
              <LayeredBookIcon size={64} />
              <h2>No reading sessions</h2>
              <p>Log a session to start your history.</p>
              {!today && <Button onClick={() => setView("Today")}>Back to Today</Button>}
            </div>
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
