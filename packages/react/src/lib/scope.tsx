"use client";
import { useRef } from "react";

// Mount at the nearest scope so inherited variables (including brand overrides)
// survive portalling. Leave the default body host in place for document themes.
export function usePortalScope() {
  const container = useRef<HTMLElement | null>(null);
  const marker = (
    <span
      hidden
      ref={(node) => {
        const scope = node?.closest<HTMLElement>("[data-tact-theme],[data-tact-density]");
        container.current = scope && scope !== node?.ownerDocument.documentElement ? scope : null;
      }}
    />
  );
  return { marker, container };
}
