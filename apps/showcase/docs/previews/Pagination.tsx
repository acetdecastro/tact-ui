"use client";
import { useState } from "react";
import { ListRow, Pagination, Stack } from "@tact-ui/react";

export function PaginationExample() {
  const [page, setPage] = useState(1);
  const books = ["The Creative Act", "Norwegian Wood", "Just Kids", "Ways of Seeing", "Outline"];
  const start = (page - 1) * 2;
  return (
    <Stack>
      <div aria-live="polite">
        {books.slice(start, start + 2).map((title) => (
          <ListRow key={title} title={title} />
        ))}
      </div>
      <Pagination page={page} pageSize={2} total={books.length} noun="books" onPageChange={setPage} />
    </Stack>
  );
}
