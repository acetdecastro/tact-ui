import { useId } from "react";

// Keep the tabletop silhouette and fold aligned with the SwiftUI Canvas.
export function PlaceCard() {
  const id = useId();
  return (
    <svg className="place-card" viewBox="0 0 120 76" width="120" height="76" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-paper`} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".04" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".14" />
        </linearGradient>
        <path id={`${id}-face`} d="M28 12H95L82 59Q81 62 78 62H15Q11 62 12 59L24 15Q25 12 28 12Z" />
      </defs>
      <path
        d="M95 12L108 59Q109 62 105 62H80Z"
        stroke="currentColor"
        strokeOpacity=".6"
        fill="currentColor"
        fillOpacity=".35"
      />
      <use href={`#${id}-face`} fill="var(--tact-color-surface-raised)" />
      <use href={`#${id}-face`} fill={`url(#${id}-paper)`} stroke="currentColor" strokeOpacity=".7" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="53" cy="37" r="11" />
        <circle cx="53" cy="37" r="7" />
        <path d="M33 27V33C33 38 39 38 39 33V27M36 27V47M71 47V27Q67 29 67 39H71" />
      </g>
    </svg>
  );
}
