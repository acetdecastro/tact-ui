"use client";
import { ArrowUpRightIcon, Link } from "@tact-ui/react";

export function LinkExample() {
  return (
    <Link
      href="/examples/reader"
      style={{ display: "inline-flex", gap: "var(--tact-space-1)", alignItems: "center" }}
    >
      Open Folio <ArrowUpRightIcon size={16} />
    </Link>
  );
}
