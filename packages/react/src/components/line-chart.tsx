"use client";
import { useRef, useState } from "react";
import { Tooltip } from "./menu.js";
import { plot, Stroke, type ChartPoint } from "./charts.js";
export function LineChart({
  points,
  label,
  ceiling,
}: {
  points: readonly ChartPoint[];
  label: string;
  ceiling?: number;
}) {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const coords = plot(points, ceiling, 4.5);
  if (!points.length) return <p role="status">No data</p>;
  return (
    <figure className="tact-line-chart" aria-label={label}>
      <Stroke coords={coords} />
      {points.map(({ label: name, value, formatted }, i) => {
        const text = `${name} · ${formatted ?? value}`;
        return (
          <span key={name} className="tact-line-column" style={{ left: `${coords[i].x}%` }}>
            <Tooltip content={text}>
              <button
                type="button"
                ref={(node) => {
                  refs.current[i] = node;
                }}
                aria-label={text}
                aria-pressed={pinned === i}
                style={{ top: `${coords[i].y}%` }}
                tabIndex={Math.min(active, points.length - 1) === i ? 0 : -1}
                onClick={() => setPinned(pinned === i ? null : i)}
                onFocus={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setPinned(null);
                    return;
                  }
                  const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: points.length - 1 }[
                    e.key
                  ];
                  if (next === undefined) return;
                  e.preventDefault();
                  refs.current[next]?.focus();
                }}
              />
            </Tooltip>
            <span aria-hidden="true">{name}</span>
          </span>
        );
      })}
      {pinned !== null && points[pinned] && (
        <output>
          {points[pinned].label} · {points[pinned].formatted ?? points[pinned].value}
        </output>
      )}
    </figure>
  );
}
