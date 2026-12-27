"use client";
import { useSave } from "../components/useSave";
import { DataPreview } from "../components/ExampleLoading";
import { useDemo } from "../components/demo";
import { DemoIndicator } from "../components/FailureSimulator";
import { useSearchShortcut } from "../components/useSearchShortcut";
import {
  DateRangePicker,
  DateField,
  Popover,
  Stack,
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
  Drawer,
  Timeline,
  FilterBar,
  FilterChip,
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
import {
  dayLabel,
  migrate,
  validDay,
  books,
  initial,
  minuteError,
  readingStorageKey,
  type Session,
  useReading,
  mergeSessions,
} from "./reading";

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

function LogReading({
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

type ReadingChange = { message: string; tone: "success" | "information"; before: Session[] };

export function Reader() {
  const { sandbox } = useDemo("folio");
  return <ReaderContent key={String(sandbox)} />;
}
function ReaderContent() {
  const [view, setView] = useState<"Today" | "History">("Today");
  const [book, setBook] = useState<Session | null>(null);
  const [showBook, setShowBook] = useState(false);
  const bookTrigger = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  const [{ sessions, goal }, saveReading, temporary, date, latest] = useReading();
  const [change, setChange] = useState<ReadingChange | null>(null);
  // A local Undo must never replace a newer history saved in another tab.
  useEffect(() => {
    function clearUndo(event: StorageEvent) {
      if (event.key === null || event.key === readingStorageKey) setChange(null);
    }
    window.addEventListener("storage", clearUndo);
    return () => window.removeEventListener("storage", clearUndo);
  }, []);
  const total = sessions.reduce((sum, entry) => (entry.day === date ? sum + entry.minutes : sum), 0);
  const today = view === "Today";
  const searchInput = useSearchShortcut();
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState("recent");
  const query = search.trim().toLowerCase();
  const [author, setAuthor] = useState("");
  const [duration, setDuration] = useState("");
  const [range, setRange] = useState({ start: "", end: "" });
  const authors = Array.from(new Set(sessions.map((s) => s.author).filter(Boolean)));
  const chips = [
    { id: "search", label: search, remove: () => setSearch("") },
    { id: "author", label: author, remove: () => setAuthor("") },
    { id: "duration", label: duration, remove: () => setDuration("") },
    {
      id: "range.start",
      label: range.start && `From ${range.start}`,
      remove: () => setRange({ ...range, start: "" }),
    },
    {
      id: "range.end",
      label: range.end && `Through ${range.end}`,
      remove: () => setRange({ ...range, end: "" }),
    },
  ].filter((item) => item.label);
  function clear() {
    setSearch("");
    setAuthor("");
    setDuration("");
    setRange({ start: "", end: "" });
    searchInput.current?.focus();
  }
  const chronological = [...sessions].sort((a, b) => b.day.localeCompare(a.day));
  const visible = today
    ? chronological.slice(0, 3)
    : chronological.filter(
        (row) =>
          (!author || row.author === author) &&
          (!duration || (duration === "Under 15 min" ? row.minutes < 15 : row.minutes >= 15)) &&
          (!range.start || row.day >= range.start) &&
          (!range.end || row.day <= range.end) &&
          (row.title.toLowerCase().includes(query) || row.author.toLowerCase().includes(query)),
      );
  const recentMinutes = today
    ? []
    : visible
        .slice(0, 12)
        .map((entry) => entry.minutes)
        .reverse();
  if (!today && order === "longest") visible.sort((a, b) => b.minutes - a.minutes);
  const selection = useSelection(today ? [] : visible.map((entry) => entry.id), "sessions");
  const historySave = useSave("folio");
  function update(next: Session[], message: string, tone: ReadingChange["tone"]) {
    historySave.submit(() => commit(next, message, tone));
  }
  function commit(next: Session[], message: string, tone: ReadingChange["tone"]) {
    historySave.cancel();
    const current = latest();
    setChange({ message, tone, before: current.sessions });
    saveReading({ ...current, sessions: mergeSessions(sessions, next, current.sessions) });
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
            save={(goal) => {
              historySave.cancel();
              saveReading({ ...latest(), goal });
            }}
            reset={() => {
              historySave.cancel();
              saveReading(migrate(initial, date));
              setChange(null);
              setView("Today");
            }}
          />
          <Avatar className="reader-avatar" name="A. D." />
        </div>
      </header>
      <main id="main" className="reader-main">
        <DataPreview view="reader" skip={!today} />
        <DemoIndicator product="folio" />
        {today && (
          <section className="reader-hero" aria-label="Reading goal">
            <time dateTime={date}>
              {new Date(date).toLocaleDateString("en-US", {
                month: "long",
                weekday: "long",
                day: "numeric",
                timeZone: "UTC",
              })}
            </time>
            <h1 aria-live="polite">{total} min</h1>
            <p>{total >= goal ? `Goal reached · ${goal} min today` : `of ${goal} min today`}</p>
            <ReadingProgress className="reader-progress" minutes={total} goal={goal} />
            <LogReading
              date={date}
              sessions={sessions}
              save={(entry) => {
                const id = sessions.reduce((max, session) => Math.max(max, session.id), 0) + 1;
                const clock = new Date();
                commit(
                  [
                    {
                      ...entry,
                      id,
                      time: clock.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      }),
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
          {historySave.feedback}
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
                    historySave.cancel();
                    saveReading({ ...latest(), sessions: change.before });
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
          {!today && sessions.length > 0 && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span aria-live="polite" className="tact-hint">
                  {visible.length} {visible.length === 1 ? "session" : "sessions"}
                </span>
                <Popover
                  title="History filters"
                  trigger={
                    <Button variant="secondary" size="sm">
                      Filters
                    </Button>
                  }
                >
                  <Stack>
                    <Select
                      aria-label="Author filter"
                      value={author}
                      options={["", ...authors].map((value) => ({
                        value,
                        label: value || "All authors",
                      }))}
                      onValueChange={setAuthor}
                    />
                    <Select
                      aria-label="Duration"
                      value={duration}
                      options={["", "Under 15 min", "15 min or more"].map((value) => ({
                        value,
                        label: value || "All durations",
                      }))}
                      onValueChange={setDuration}
                    />
                    <DateRangePicker
                      presets={[
                        { label: "Today", days: 0 },
                        { label: "Yesterday", days: -1 },
                        { label: "7 days ago", days: -7 },
                      ]}
                      label="Reading dates"
                      value={range}
                      onValueChange={setRange}
                      max={date}
                      today={date}
                    />
                  </Stack>
                </Popover>
              </div>
              {!!chips.length && (
                <FilterBar onClear={clear}>
                  {chips.map(({ id, label, remove }) => (
                    <FilterChip
                      key={id}
                      label={label}
                      onRemove={() => {
                        remove();
                        searchInput.current?.focus();
                      }}
                    />
                  ))}
                </FilterBar>
              )}
            </>
          )}
          {!today && sessions.length > 0 && !visible.length && (
            <EmptyState
              state="filtered"
              title="No matching sessions"
              description="Clear the search or try another title or author."
              role="status"
            >
              <Button variant="ghost" onClick={clear}>
                Reset filters
              </Button>
            </EmptyState>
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
                      return { ...entry, id: id++, time, day: entry.day ?? date };
                    });
                    clear();
                    setOrder("recent");
                    commit([...added, ...sessions], `${added.length} imported`, "success");
                  }}
                />
              )}
              {visible.length > 0 && selection.controls}
            </div>
          )}
          <Drawer
            title={book?.title}
            description={book?.author || undefined}
            open={showBook}
            onOpenChange={setShowBook}
            finalFocus={bookTrigger}
          >
            <Timeline
              aria-label="Reading history"
              items={chronological
                .filter((row) => row.title === book?.title && row.author === book?.author)
                .map((row) => ({
                  id: String(row.id),
                  title: `${row.minutes} min`,
                  time: new Date(row.day).toLocaleDateString("en-US", {
                    dateStyle: "medium",
                    timeZone: "UTC",
                  }),
                  dateTime: row.day,
                  detail: row.time,
                }))}
            />
          </Drawer>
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
                  <h3>
                    {selection.mode ? (
                      entry.title
                    ) : (
                      <button
                        type="button"
                        className="session-title"
                        onClick={(event) => {
                          bookTrigger.current = event.currentTarget;
                          setBook(entry);
                          setShowBook(true);
                        }}
                      >
                        {entry.title}
                      </button>
                    )}
                  </h3>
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
                    ? entry.day === date
                      ? entry.time
                      : dayLabel(entry.day, date)
                    : `${dayLabel(entry.day, date)}, ${entry.time}`}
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
