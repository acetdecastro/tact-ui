"use client";
import { useId, useSyncExternalStore } from "react";
import { SegmentedControl, SunIcon, MoonIcon, MonitorIcon } from "@tact-ui/react";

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

export function Appearance() {
  const label = useId();
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.tactTheme || "system",
    () => "system",
  );
  return (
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
  );
}
