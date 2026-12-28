"use client";
import { useState } from "react";
import { FilterBar, FilterChip, Button } from "@tact-ui/react";

export function FilterBarExample() {
  const [filters, setFilters] = useState(["Paid", "January"]);
  return filters.length ? (
    <FilterBar onClear={() => setFilters([])}>
      {filters.map((label) => (
        <FilterChip
          key={label}
          label={label}
          onRemove={() => setFilters(filters.filter((f) => f !== label))}
        />
      ))}
    </FilterBar>
  ) : (
    <Button onClick={() => setFilters(["Paid", "January"])}>Restore filters</Button>
  );
}
