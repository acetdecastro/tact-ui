"use client";
import { useState } from "react";
import { Book } from "./Book";
export function Preview() {
  const [minutes, setMinutes] = useState(24);
  return (
    <div className="folio-preview">
      <Book large progress={minutes / 30} />
      <input
        className="folio-scrub"
        type="range"
        aria-label="Reading progress preview"
        aria-valuetext={`${minutes} of 30 minutes`}
        min={0}
        max={30}
        value={minutes}
        onChange={(event) => setMinutes(event.target.valueAsNumber)}
      />
      <output aria-hidden="true">{minutes} of 30 min</output>
    </div>
  );
}
