"use client";

import { useMemo, useSyncExternalStore } from "react";

// Server rendering always starts with the examples. Read browser data only after hydration,
// and keep edits in memory for this visit if the browser refuses a write.
export function createDemoStore<T>(
  storage: "localStorage" | "sessionStorage",
  key: string,
  initial: T,
  decode: (parsed: unknown) => T,
) {
  let fallback: string | undefined;
  function subscribe(update: () => void) {
    function changed(event: StorageEvent) {
      if (event.key === key || event.key === null) update();
    }
    window.addEventListener("storage", changed);
    window.addEventListener(key, update);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener(key, update);
    };
  }
  function read() {
    if (fallback !== undefined) return fallback;
    try {
      return window[storage].getItem(key) ?? "";
    } catch {
      return "";
    }
  }
  function write(state: T) {
    const raw = JSON.stringify(state);
    try {
      window[storage].setItem(key, raw);
      // Some privacy settings allow a write but block reading it back.
      fallback = window[storage].getItem(key) === raw ? undefined : raw;
    } catch {
      fallback = raw;
    }
    window.dispatchEvent(new Event(key));
  }
  function snapshot(raw = read()) {
    if (!raw) return initial;
    try {
      return decode(JSON.parse(raw));
    } catch {
      return initial;
    }
  }
  function clear() {
    fallback = undefined;
    try {
      window[storage].removeItem(key);
    } catch {
      fallback = "";
    }
    window.dispatchEvent(new Event(key));
  }
  return { clear, subscribe, read, write, snapshot, isTemporary: () => fallback !== undefined };
}

export function useDemoState<T>(store: ReturnType<typeof createDemoStore<T>>) {
  const raw = useSyncExternalStore(store.subscribe, store.read, () => "");
  const state = useMemo(() => store.snapshot(raw), [raw, store]);
  return [state, store.write, store.isTemporary()] as const;
}
