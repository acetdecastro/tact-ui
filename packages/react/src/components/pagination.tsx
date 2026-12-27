"use client";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { IconButton } from "./button.js";

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  noun?: string;
  onPageChange: (page: number) => void;
  className?: string;
}
export function Pagination({
  page,
  pageSize,
  total,
  noun = "items",
  onPageChange,
  className,
}: PaginationProps) {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  return (
    <nav className={cn("tact-page", className)} aria-label="Pagination">
      <span aria-live="polite">
        {start}–{Math.min(page * pageSize, total)} of {total} {noun}
      </span>
      <IconButton
        variant="secondary"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeftIcon size={16} />
      </IconButton>
      <IconButton
        variant="secondary"
        aria-label="Next page"
        disabled={page * pageSize >= total}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRightIcon size={16} />
      </IconButton>
    </nav>
  );
}
