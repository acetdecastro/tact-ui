"use client";
import { useSyncExternalStore } from "react";
import { Button, SunIcon, MoonIcon, MonitorIcon } from "@tact-ui/react";

function subscribe(update: () => void) {
  window.addEventListener("appearance", update);
  return () => window.removeEventListener("appearance", update);
}
function choose(value: string) {
  document.documentElement.dataset.tactTheme = value;
  try {
    localStorage.setItem("tact-theme", value);
  } catch {
    /* Session-only when storage is disabled. */
  }
  window.dispatchEvent(new Event("appearance"));
}
export function Appearance() {
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.tactTheme || "system",
    () => "system",
  );
  return (
    <fieldset className="appearance">
      <legend>Appearance</legend>
      <div className="flex gap-1 flex-wrap">
        {(
          [
            ["System", MonitorIcon],
            ["Light", SunIcon],
            ["Dark", MoonIcon],
          ] as const
        ).map(([name, Icon]) => (
          <Button
            key={name}
            size="sm"
            variant="ghost"
            aria-pressed={theme === name.toLowerCase()}
            onClick={() => choose(name.toLowerCase())}
          >
            <Icon size={16} />
            {name}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
