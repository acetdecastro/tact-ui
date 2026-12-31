"use client";
import { useState } from "react";
import { Book } from "./Book";
import styles from "./book.module.css";

export function Preview({ showTotal = false }: { showTotal?: boolean }) {
  const [minutes, setMinutes] = useState(24);
  const goal = 30;
  return (
    <>
      {showTotal && (
        <>
          <strong>{minutes} min</strong>
          <p>{minutes === goal ? "Goal reached" : `of ${goal} min today`}</p>
        </>
      )}
      <div className={`${styles.preview} ${showTotal ? styles.sample : "folio-preview"}`}>
        <Book large progress={minutes / goal} />
        <input
          className={styles.scrub}
          type="range"
          aria-label="Reading progress preview"
          aria-valuetext={`${minutes} of ${goal} minutes`}
          min={0}
          max={goal}
          value={minutes}
          onChange={(event) => setMinutes(event.target.valueAsNumber)}
        />
        {!showTotal && (
          <output aria-hidden="true">
            {minutes} of {goal} min
          </output>
        )}
      </div>
    </>
  );
}
