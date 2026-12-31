"use client";
import { ReadingProgress } from "./Book";
import type { Session } from "./reading";
import { LogSession } from "./LogSession";
import type { Commit } from "./History";
export function Today({
  goal,
  date,
  sessions,
  commit,
}: {
  goal: number;
  date: string;
  sessions: Session[];
  commit: Commit;
}) {
  const total = sessions.reduce((sum, entry) => (entry.day === date ? sum + entry.minutes : sum), 0);
  return (
    <section className="reader-hero" aria-label="Reading goal">
      <time dateTime={date} data-tact-product="folio-v1">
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
      <LogSession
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
  );
}
