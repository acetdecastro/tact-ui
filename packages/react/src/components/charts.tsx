"use client";

import { useRef, useState } from "react";
import { Tooltip } from "./menu.js";
import { ArrowDownIcon, ArrowUpIcon } from "../icons.js";

export interface ChartPoint {
  label: string;
  value: number;
  formatted?: string;
}
function plot(points: readonly ChartPoint[], ceiling?: number, inset = 0) {
  const values = points.map((p) => p.value);
  const low = Math.min(0, ...values);
  const high = Math.max(0, ceiling ?? 0, ...values);
  return points.map(({ value }, index) => ({
    x: points.length === 1 ? 50 : inset + (index * (100 - 2 * inset)) / (points.length - 1),
    y: 100 - (100 * (value - low)) / (high - low || 1),
  }));
}
function Stroke({ coords }: { coords: ReturnType<typeof plot> }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        points={coords.map(({ x, y }) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export function Sparkline({ values, label }: { values: readonly number[]; label: string }) {
  if (!values.length) return <span>No data</span>;
  const coords = plot(values.map((value) => ({ value, label: "" })));
  return (
    <span className="tact-spark" role="img" aria-label={label}>
      <Stroke
        coords={
          coords.length === 1
            ? [
                { ...coords[0], x: 0 },
                { ...coords[0], x: 100 },
              ]
            : coords
        }
      />
    </span>
  );
}
export function Trend({ change, unit = "", label }: { change: number; unit?: string; label: string }) {
  return (
    <span className="tact-trend">
      {change > 0 ? <ArrowUpIcon size={16} /> : change < 0 ? <ArrowDownIcon size={16} /> : null}
      {change === 0 ? "No change" : `${change > 0 ? "+" : ""}${change}${unit}`} {label}
    </span>
  );
}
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
