"use client";
import { useId, useSyncExternalStore } from "react";
import { type TactCorners, SegmentedControl, SunIcon, MoonIcon, MonitorIcon } from "@tact-ui/react";

function subscribe(update: () => void) {
  window.addEventListener("appearance", update);
  return () => window.removeEventListener("appearance", update);
}

export function chooseTheme(value: string) {
  document.documentElement.dataset.tactTheme = value;
  try {
    localStorage.setItem("tact-theme", value);
  } catch {
    /* Session-only when storage is disabled. */
  }
  window.dispatchEvent(new Event("appearance"));
}

const options = [
  { label: "System", value: "system", icon: <MonitorIcon size={16} /> },
  { label: "Light", value: "light", icon: <SunIcon size={16} /> },
  { label: "Dark", value: "dark", icon: <MoonIcon size={16} /> },
];

export const cornerOptions = [
  "sharp",
  "crisp",
  "round",
  "soft",
] as const satisfies readonly TactCorners[];

export function CornerControl({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: TactCorners) => void;
}) {
  const label = useId();
  return (
    <fieldset className="appearance corners">
      <legend id={label}>Corners</legend>
      <SegmentedControl
        aria-labelledby={label}
        size="sm"
        value={value}
        options={cornerOptions.map((key) => ({
          value: key,
          label: key[0].toUpperCase() + key.slice(1),
        }))}
        onValueChange={(next) => {
          const preset = cornerOptions.find((key) => key === next);
          if (preset) onChange(preset);
        }}
      />
    </fieldset>
  );
}

function chooseCorners(value: TactCorners) {
  document.documentElement.dataset.tactCorners = value;
  try {
    localStorage.setItem("tact-corners", value);
  } catch {
    /* Session-only when storage is disabled. */
  }
  window.dispatchEvent(new Event("appearance"));
}

export function Appearance() {
  const label = useId();
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.tactTheme || "system",
    () => "system",
  );
  const corners = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.tactCorners || "round",
    () => "round",
  );
  return (
    <>
      <fieldset className="appearance">
        <legend id={label}>Appearance</legend>
        <SegmentedControl
          aria-labelledby={label}
          size="sm"
          options={options}
          value={theme}
          onValueChange={chooseTheme}
        />
      </fieldset>
      <CornerControl value={corners} onChange={chooseCorners} />
    </>
  );
}
