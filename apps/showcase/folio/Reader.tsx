"use client";
import { useSearchShortcut } from "../components/useSearchShortcut";
import {
  InlineEdit,
  Sparkline,
  ActionBar,
  AlertDialog,
  ArrowUpRightIcon,
  Autocomplete,
  Avatar,
  Button,
  CalendarIcon,
  DuotoneCalendarIcon,
  Dialog,
  EmptyState,
  Field,
  HistoryIcon,
  DuotoneHistoryIcon,
  IconButton,
  LayeredBookIcon,
  Notice,
  NumberField,
  PlusIcon,
  SearchIcon,
  Select,
  SettingsIcon,
  TextInput,
  TrashIcon,
} from "@tact-ui/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { HistoryImport } from "./HistoryImport";
import { useSelection } from "../components/Selection";
import { FailureSimulator } from "../components/FailureSimulator";
import { Appearance } from "../components/Appearance";
import { ReadingProgress } from "./Book";
import { Brand } from "./Brand";
import { books, initial, minuteError, readingStorageKey, type Session, useReading } from "./reading";

const nav = [
  ["Today", CalendarIcon, DuotoneCalendarIcon],
  ["History", HistoryIcon, DuotoneHistoryIcon],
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
      <FailureSimulator product="folio" />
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
        <Button data-kubai-trigger className="reader-log" size="lg">
          <PlusIcon motion size={24} />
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
  const searchInput = useSearchShortcut();
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState("recent");
  const query = search.trim().toLowerCase();
  const visible = today
    ? sessions.slice(0, 3)
    : sessions.filter(
        ({ title, author }) =>
          title.toLowerCase().includes(query) || author.toLowerCase().includes(query),
      );
  const recentMinutes = today
    ? []
    : visible
        .slice(0, 12)
        .map((entry) => entry.minutes)
        .reverse();
  if (!today && order === "longest") visible.sort((a, b) => b.minutes - a.minutes);
  const selection = useSelection(today ? [] : visible.map((entry) => entry.id), "sessions");
  function update(next: Session[], message: string, tone: ReadingChange["tone"]) {
    setChange({ message, tone, before: sessions });
    saveReading({ sessions: next, goal });
  }
  return (
    <>
      <header className="reader-head">
        <Brand />
        <nav aria-label="Reading">
          {nav.map(([name, Icon, SelectedIcon]) => (
            <Button
              key={name}
              variant="ghost"
              aria-current={view === name ? "page" : undefined}
              onClick={() => setView(name)}
            >
              {view === name ? <SelectedIcon size={24} /> : <Icon size={24} />}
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
          <Avatar className="reader-avatar" name="A. D." />
        </div>
      </header>
      <main id="main" className="reader-main">
        {today && (
          <section className="reader-hero" aria-label="Reading goal">
            <time dateTime="2027-01-04">Monday, January 4</time>
            <h1 aria-live="polite">{total} min</h1>
            <p>{total >= goal ? `Goal reached · ${goal} min today` : `of ${goal} min today`}</p>
            <ReadingProgress className="reader-progress" minutes={total} goal={goal} />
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
          {!today && sessions.length > 0 && (
            <div className="history-tools">
              <TextInput
                type="search"
                ref={searchInput}
                aria-keyshortcuts="Control+/ Meta+/"
                title="Search (Command / or Ctrl /)"
                aria-label="Search sessions"
                placeholder="Title or author"
                leading={<SearchIcon />}
                clearable
                clearLabel="Clear search"
                value={search}
                onValueChange={setSearch}
              />
              <Select
                aria-label="Sort sessions"
                value={order}
                onValueChange={setOrder}
                options={[
                  { value: "recent", label: "Most recent" },
                  { value: "longest", label: "Longest first" },
                ]}
              />
            </div>
          )}
          {!today && sessions.length > 0 && !visible.length && (
            <EmptyState
              title="No matching sessions"
              description="Clear the search or try another title or author."
              role="status"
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
          {!today && (
            <div className="selection-tools history-selection">
              {recentMinutes.length > 1 && !selection.mode && (
                <span className="history-trend">
                  <Sparkline
                    values={recentMinutes}
                    label={`Recent minutes, oldest to newest: ${recentMinutes.join(", ")}`}
                  />
                  Avg {Math.round(recentMinutes.reduce((sum, n) => sum + n, 0) / recentMinutes.length)}{" "}
                  min
                </span>
              )}
              {!selection.mode && (
                <HistoryImport
                  onImport={(entries) => {
                    const time = new Date().toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    });
                    const used = new Set(sessions.map((s) => s.id));
                    let id = 1;
                    const added = entries.map((entry) => {
                      while (used.has(id)) id++;
                      return { ...entry, id: id++, time, day: "Today" as const };
                    });
                    setSearch("");
                    setOrder("recent");
                    update([...added, ...sessions], `${added.length} imported`, "success");
                  }}
                />
              )}
              {visible.length > 0 && selection.controls}
            </div>
          )}
          <ul>
            {visible.map((entry) => (
              <li key={entry.id} data-selected={selection.selected.has(entry.id)}>
                {entry.cover ? (
                  <Image alt="" src={`/folio/${entry.cover}.svg`} width={70} height={94} unoptimized />
                ) : (
                  <span className="custom-cover" aria-hidden="true">
                    {entry.title[0]}
                  </span>
                )}
                <div className="session-copy">
                  <h3>{entry.title}</h3>
                  {entry.author &&
                    (today || selection.mode ? (
                      <p>{entry.author}</p>
                    ) : (
                      <InlineEdit
                        label={`author of ${entry.title}`}
                        value={entry.author}
                        maxLength={100}
                        onSave={(author) =>
                          update(
                            sessions.map((item) => (item.id === entry.id ? { ...item, author } : item)),
                            "Author updated",
                            "success",
                          )
                        }
                      />
                    ))}
                </div>
                <span className="session-time">
                  {today
                    ? entry.day === "Today"
                      ? entry.time
                      : entry.day
                    : `${entry.day}, ${entry.time}`}
                </span>
                <strong>{entry.minutes} min</strong>
                {!today &&
                  (selection.mode ? (
                    selection.checkbox(entry.id, `${entry.title} session`)
                  ) : (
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
                  ))}
              </li>
            ))}
          </ul>
          {!today && (
            <ActionBar count={selection.selected.size} onClear={selection.clear}>
              <Button
                size="sm"
                variant="destructive"
                aria-label="Remove selected"
                onClick={() => {
                  const count = selection.selected.size;
                  selection.clear();
                  update(
                    sessions.filter((entry) => !selection.selected.has(entry.id)),
                    count === 1 ? "Session removed" : `${count} sessions removed`,
                    "information",
                  );
                  requestAnimationFrame(() => undo.current?.focus());
                }}
              >
                Remove
              </Button>
            </ActionBar>
          )}
        </section>
      </main>
    </>
  );
}
