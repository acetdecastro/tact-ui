"use client";

import { type Ref, useCallback } from "react";
import { scrollbarRef } from "./scrollbar.js";

// Preserve both forms of React 19 ref cleanup, including a consumer's callback.
export function useScrollbarRef<T extends HTMLElement>(ref?: Ref<T>) {
  return useCallback(
    (node: T | null) => {
      if (!node) return;
      const detach = scrollbarRef(node);
      const cleanup = typeof ref === "function" ? ref(node) : undefined;
      if (ref && typeof ref !== "function") ref.current = node;
      return () => {
        detach?.();
        if (cleanup) cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
}
