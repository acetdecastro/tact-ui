import { Button, Dialog, FileUpload } from "@tact-ui/react";
import { useRef, useState } from "react";
import { useSave } from "../components/useSave";
import { validDay, localDay, minuteError, type Session } from "./reading";

type Entry = Pick<Session, "title" | "author" | "minutes"> & { day?: string };
export function readEntries(text: string): Entry[] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data) || !data.length || data.length > 100) throw Error("Invalid list");
  return data.map((row) => {
    if (
      typeof row?.title !== "string" ||
      !row.title.trim() ||
      row.title.length > 150 ||
      typeof (row.author ?? "") !== "string" ||
      (row.author ?? "").length > 100 ||
      (row.date !== undefined && (!validDay(row.date) || row.date > localDay())) ||
      minuteError(row.minutes)
    )
      throw Error("Invalid entry");
    return {
      ...(row.date ? { day: row.date } : {}),
      title: row.title.trim(),
      author: row.author?.trim() ?? "",
      minutes: row.minutes,
    };
  });
}
export function HistoryImport({ onImport }: { onImport: (entries: Entry[]) => void }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const attempt = useSave("folio");
  const [reading, setReading] = useState(false);
  const request = useRef(0);
  return (
    <Dialog
      title="Import sessions"
      trigger={
        <Button variant="ghost" size="sm">
          Import
        </Button>
      }
      open={open}
      onOpenChange={(next) => {
        request.current++;
        attempt.cancel();
        setReading(false);
        setOpen(next);
        setEntries([]);
        setError(false);
      }}
      description="Import up to 100 sessions. Optional date uses YYYY-MM-DD and defaults to today."
      footer={
        <Button
          loading={attempt.pending || reading}
          disabled={!entries.length}
          onClick={() => {
            attempt.submit(() => {
              onImport(entries);
              setOpen(false);
            });
          }}
        >
          Add sessions
        </Button>
      }
    >
      {attempt.feedback}
      {reading && <p role="status">Reading file…</p>}
      <FileUpload
        disabled={attempt.pending}
        label="Session file"
        accept=".json,application/json"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          const id = ++request.current;
          setEntries([]);
          setError(false);
          attempt.cancel();
          setReading(!!file);
          if (!file) return;
          try {
            if (file.size > 100000) throw Error("File too large");
            const data = readEntries(await file.text());
            if (id === request.current) setEntries(data);
          } catch {
            if (id === request.current) setError(true);
          } finally {
            if (id === request.current) setReading(false);
          }
        }}
      />
      <code className="tact-hint">{'[{"title":"Dune","author":"Frank Herbert","minutes":20}]'}</code>
      {error && (
        <p role="alert">
          Use a JSON list up to 100 KB. Each entry needs a title and 1–1,440 whole minutes.
        </p>
      )}
      {entries.length > 0 && (
        <p role="status">
          {entries.length} ready · {entries.reduce((n, row) => n + row.minutes, 0)} min
        </p>
      )}
    </Dialog>
  );
}
