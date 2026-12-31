"use client";
import { ChevronLeftIcon, ChevronRightIcon } from "@tact-ui/react";
import { useId, useState } from "react";
import { Book } from "./Book";
import styles from "./book.module.css";

export function Preview({ showTotal = false }: { showTotal?: boolean }) {
  const hint = useId();
  const [preview, setPreview] = useState<number | null>(null);
  const minutes = preview ?? 24;
  const goal = 30;
  return (
    <>
      {showTotal && (
        <>
          <strong>{minutes} min</strong>
          <p>
            {minutes === goal
              ? "Goal reached"
              : `of ${goal} min${preview === null ? " · Drag to try" : " today"}`}
          </p>
        </>
      )}
      <div className={`${styles.preview} ${showTotal ? styles.sample : "folio-preview"}`}>
        <Book large progress={minutes / goal} />
        <span hidden id={hint}>
          Drag the bookmark or use the arrow keys. This preview won’t change your reading log.
        </span>
        <input
          className={styles.scrub}
          type="range"
          aria-label="Reading progress preview"
          aria-describedby={hint}
          aria-valuetext={`${minutes} of ${goal} minutes`}
          min={0}
          max={goal}
          value={minutes}
          onChange={(event) => setPreview(event.target.valueAsNumber)}
        />
        {!showTotal && (
          <output aria-hidden="true" data-adjusted={preview !== null}>
            <ChevronLeftIcon size={16} />
            {preview === null && <span className="bookmark-hint">Drag the bookmark</span>}
            <span className="bookmark-value">
              {minutes} of {goal} min
            </span>
            <ChevronRightIcon size={16} />
          </output>
        )}
      </div>
    </>
  );
}
