"use client";

import { useEffect, useRef } from "react";

export function useSearchShortcut() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        (!event.ctrlKey && !event.metaKey) ||
        event.altKey ||
        event.shiftKey ||
        event.defaultPrevented ||
        event.isComposing
      )
        return;
      if (!ref.current || document.querySelector('[aria-modal="true"],[role="menu"],[role="listbox"]'))
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("input,textarea,[contenteditable=true],[role=dialog]")
      )
        return;
      event.preventDefault();
      ref.current.focus();
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  return ref;
}
