import { Button, Dialog, FileUpload } from "@tact-ui/react";
import { useRef, useState } from "react";
import { minuteError, type Session } from "./reading";

type Entry = Pick<Session, "title" | "author" | "minutes">;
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
      minuteError(row.minutes)
    )
      throw Error("Invalid entry");
    return { title: row.title.trim(), author: row.author?.trim() ?? "", minutes: row.minutes };
  });
}
export function HistoryImport({ onImport }: { onImport: (entries: Entry[]) => void }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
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
        setOpen(next);
        setEntries([]);
        setError(false);
      }}
      description="Add up to 100 sessions to Today from a local JSON file. Existing sessions stay in place."
      footer={
        <Button
          disabled={!entries.length}
          onClick={() => {
            onImport(entries);
            setOpen(false);
          }}
        >
          Add sessions
        </Button>
      }
    >
      <FileUpload
        label="Session file"
        accept=".json,application/json"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          const id = ++request.current;
          setEntries([]);
          setError(false);
          if (!file) return;
          try {
            if (file.size > 100000) throw Error("File too large");
            const data = readEntries(await file.text());
            if (id === request.current) setEntries(data);
          } catch {
            if (id === request.current) setError(true);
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
