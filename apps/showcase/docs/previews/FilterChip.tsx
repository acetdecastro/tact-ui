"use client";
import { useState } from "react";
import { FilterChip, Button } from "@tact-ui/react";

export function FilterChipExample() {
  const [active, setActive] = useState(true);
  return active ? (
    <FilterChip label="Overdue" onRemove={() => setActive(false)} />
  ) : (
    <Button onClick={() => setActive(true)}>Filter overdue</Button>
  );
}
