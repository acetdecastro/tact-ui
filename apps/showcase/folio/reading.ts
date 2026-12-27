import { useEffect, useState } from "react";
import { sandboxStore, useDemo } from "../components/demo";
import { createDemoStore, useDemoState } from "../components/demo-storage";

export const books = [
  { title: "The Creative Act", author: "Rick Rubin", cover: "creative" },
  { title: "Norwegian Wood", author: "Haruki Murakami", cover: "wood" },
  { title: "The Design of Everyday Things", author: "Don Norman", cover: "design" },
];
export type Session = {
  id: number;
  title: string;
  author: string;
  cover?: string;
  minutes: number;
  time: string;
  day: string;
};
type Reading = { sessions: Session[]; goal: number };
export const initial: Reading = {
  sessions: [
    { ...books[0], id: 3, minutes: 14, time: "2:10 PM", day: "Today" },
    { ...books[1], id: 2, minutes: 10, time: "8:30 AM", day: "Today" },
    { ...books[2], id: 1, minutes: 22, time: "6:15 PM", day: "Yesterday" },
  ],
  goal: 30,
};

export function minuteError(value: number) {
  return Number.isInteger(value) && value > 0 && value <= 1440
    ? ""
    : "Enter a whole number from 1 to 1,440.";
}

function isSession(entry: Session) {
  return (
    entry &&
    Number.isSafeInteger(entry.id) &&
    entry.id > 0 &&
    entry.id < 1_000_000_000 &&
    typeof entry.title === "string" &&
    entry.title.trim().length > 0 &&
    entry.title.length <= 150 &&
    typeof entry.author === "string" &&
    entry.author.length <= 100 &&
    (!entry.cover || books.some((book) => book.cover === entry.cover)) &&
    !minuteError(entry.minutes) &&
    typeof entry.time === "string" &&
    entry.time.length <= 12 &&
    (entry.day === "Today" || entry.day === "Yesterday" || validDay(entry.day))
  );
}

export const readingStorageKey = "tact-folio-reading-v1";
export function localDay(now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
}
export function validDay(day: unknown): day is string {
  return (
    typeof day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    !day.startsWith("0000") &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
function yesterday(day: string) {
  return new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10);
}
export function dayLabel(day: string, today: string) {
  return day === today ? "Today" : day === yesterday(today) ? "Yesterday" : day;
}
export function migrate(data: Reading, today: string) {
  return {
    ...data,
    sessions: data.sessions.map((row) => ({
      ...row,
      day: row.day === "Today" ? today : row.day === "Yesterday" ? yesterday(today) : row.day,
    })),
  };
}
function decode(raw: unknown) {
  const data = raw as Reading | null;
  if (!data || minuteError(data.goal) || !Array.isArray(data.sessions)) return initial;
  const sessions = data.sessions.filter(isSession);
  if (
    sessions.length !== data.sessions.length ||
    new Set(sessions.map((s) => s.id)).size !== sessions.length
  )
    return initial;
  return { goal: data.goal, sessions };
}
const readingStore = createDemoStore("localStorage", readingStorageKey, initial, decode);
const sandbox = sandboxStore<Reading>("folio", "folio.sessions", { sessions: [], goal: 30 }, decode);
export function useReading() {
  const store = useDemo("folio").sandbox ? sandbox : readingStore;
  const [data, write, temporary] = useDemoState(store);
  const [today, setToday] = useState("2027-01-04");
  useEffect(() => {
    let timer: number;
    function sync() {
      const now = new Date();
      const day = localDay(now);
      setToday(day);
      const latest = store.snapshot();
      if (latest !== initial && latest.sessions.some((row) => !validDay(row.day)))
        write(migrate(latest, day));
      window.clearTimeout(timer);
      timer = window.setTimeout(
        sync,
        new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime() + 50,
      );
    }
    sync();
    window.addEventListener("focus", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
    };
  }, [store, write]);
  function latest() {
    return migrate(store.snapshot(), localDay());
  }
  return [migrate(data, today), write, temporary, today, latest] as const;
}

// A delayed operation describes edits relative to the list the user saw.
// Reapply only those edits so newer sessions and independent author edits survive.
export function mergeSessions(before: Session[], next: Session[], latest: Session[]) {
  const original = new Map(before.map((row) => [row.id, row]));
  const edited = new Map(next.map((row) => [row.id, row]));
  const used = new Set(latest.map((row) => row.id));
  let id = 1;
  const added = next
    .filter((row) => !original.has(row.id))
    .map((row) => {
      if (!used.has(row.id)) {
        used.add(row.id);
        return row;
      }
      while (used.has(id)) id++;
      used.add(id);
      return { ...row, id };
    });
  const retained = latest.flatMap((row) => {
    const prior = original.get(row.id);
    if (!prior || prior.title !== row.title || prior.day !== row.day || prior.time !== row.time)
      return [row];
    const change = edited.get(row.id);
    if (!change) return [];
    return [change.author === prior.author ? row : { ...row, author: change.author }];
  });
  return [...added, ...retained];
}
