"use client";
import type { useSave } from "../components/useSave";
import { useSearchShortcut } from "../components/useSearchShortcut";
import {
  DateRangePicker,
  DialogClose,
  Stack,
  InlineEdit,
  Sparkline,
  ActionBar,
  ArrowUpRightIcon,
  Button,
  ChevronRightIcon,
  Drawer,
  Timeline,
  FilterBar,
  FilterChip,
  EmptyState,
  IconButton,
  LayeredBookIcon,
  Notice,
  SearchIcon,
  Select,
  TextInput,
  TrashIcon,
} from "@tact-ui/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { ResponsivePanel, useNarrowLayout } from "../components/ResponsivePanel";
import { HistoryImport } from "./HistoryImport";
import { useSelection } from "../components/Selection";
import { dayLabel, type Session } from "./reading";
export type ReadingChange = { message: string; tone: "success" | "information"; before: Session[] };
export type Commit = (next: Session[], message: string, tone: ReadingChange["tone"]) => void;
export function History({
  today,
  date,
  sessions,
  change,
  temporary,
  setView,
  commit,
  historySave,
  onUndo,
}: {
  today: boolean;
  date: string;
  sessions: Session[];
  change: ReadingChange | null;
  temporary: boolean;
  setView: (view: "Today" | "History") => void;
  commit: Commit;
  historySave: ReturnType<typeof useSave>;
  onUndo: (before: Session[]) => void;
}) {
  const narrow = useNarrowLayout();
  const [book, setBook] = useState<Session | null>(null);
  const [showBook, setShowBook] = useState(false);
  const bookTrigger = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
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
  const count = `${visible.length} ${visible.length === 1 ? "session" : "sessions"}`;
  const sort = (
    <Select
      aria-label="Sort sessions"
      value={order}
      onValueChange={setOrder}
      options={[
        { value: "recent", label: "Most recent" },
        { value: "longest", label: "Longest first" },
      ]}
    />
  );
  function update(next: Session[], message: string, tone: ReadingChange["tone"]) {
    historySave.submit(() => commit(next, message, tone));
  }
  return (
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
                onUndo(change.before);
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
        <>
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
            {!narrow && sort}
            <span aria-live="polite" className="tact-hint">
              {count}
            </span>
            <ResponsivePanel
              title="History filters"
              trigger={
                <Button variant="secondary" size={narrow ? "md" : "sm"}>
                  Filters
                </Button>
              }
              footer={<DialogClose variant="primary">Show {count}</DialogClose>}
            >
              <Stack>
                {narrow && sort}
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
            </ResponsivePanel>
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
              Avg {Math.round(recentMinutes.reduce((sum, n) => sum + n, 0) / recentMinutes.length)} min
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
                    <ChevronRightIcon size={16} />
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
  );
}
