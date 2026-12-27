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
  day: "Today" | "Yesterday";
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
    (entry.day === "Today" || entry.day === "Yesterday")
  );
}

export const readingStorageKey = "tact-folio-reading-v1";
const readingStore = createDemoStore("localStorage", readingStorageKey, initial, (raw) => {
  const data = raw as Reading | null;
  if (!data || minuteError(data.goal) || !Array.isArray(data.sessions)) return initial;
  const sessions = data.sessions.filter(isSession);
  if (
    sessions.length !== data.sessions.length ||
    new Set(sessions.map((s) => s.id)).size !== sessions.length
  )
    return initial;
  return { goal: data.goal, sessions };
});

export function useReading() {
  return useDemoState(readingStore);
}
