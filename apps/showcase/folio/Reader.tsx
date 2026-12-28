"use client";
import { useSave } from "../components/useSave";
import { DataPreview } from "../components/ExampleLoading";
import { useDemo } from "../components/demo";
import { DemoIndicator } from "../components/FailureSimulator";
import {
  Avatar,
  Button,
  CalendarIcon,
  DuotoneCalendarIcon,
  HistoryIcon,
  DuotoneHistoryIcon,
} from "@tact-ui/react";
import { useEffect, useState } from "react";
import { Brand } from "./Brand";
import { migrate, initial, readingStorageKey, type Session, useReading, mergeSessions } from "./reading";
import { Settings } from "./Settings";
import { Today } from "./Today";
import { History, type ReadingChange } from "./History";

const nav = [
  ["Today", CalendarIcon, DuotoneCalendarIcon],
  ["History", HistoryIcon, DuotoneHistoryIcon],
] as const;

export function Reader() {
  const { sandbox } = useDemo("folio");
  return <ReaderContent key={String(sandbox)} />;
}
function ReaderContent() {
  const [view, setView] = useState<"Today" | "History">("Today");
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
  const today = view === "Today";
  const historySave = useSave("folio");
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
        {today && <Today goal={goal} date={date} sessions={sessions} commit={commit} />}
        <History
          today={today}
          date={date}
          sessions={sessions}
          change={change}
          temporary={temporary}
          setView={setView}
          commit={commit}
          historySave={historySave}
          onUndo={(before) => {
            saveReading({ ...latest(), sessions: before });
            setChange(null);
          }}
        />
      </main>
    </>
  );
}
