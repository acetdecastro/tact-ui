"use client";
import { useRef, useState } from "react";
import { ActionBar, Button, Checkbox, Label, Stack } from "@tact-ui/react";

export function ActionBarExample() {
  const [selected, setSelected] = useState<string[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const rows = [
    { name: "Forma", amount: 48000 },
    { name: "Atlas", amount: 42000 },
  ];
  function clear() {
    setSelected([]);
    setTotal(null);
    first.current?.focus();
  }
  return (
    <fieldset
      style={{ minWidth: 0, border: 0, padding: 0, margin: 0 }}
      aria-label="Payment selection"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected.length) clear();
      }}
    >
      <Stack>
        {rows.map(({ name, amount }, index) => (
          <Label
            key={name}
            style={{ display: "flex", alignItems: "center", gap: "var(--tact-space-2)" }}
          >
            <Checkbox
              ref={index === 0 ? first : undefined}
              checked={selected.includes(name)}
              onCheckedChange={(checked) => {
                setTotal(null);
                setSelected(checked ? [...selected, name] : selected.filter((item) => item !== name));
              }}
            />
            {name} · ₱{amount.toLocaleString("en-PH")}
          </Label>
        ))}
        {total !== null && <output>Total ₱{total.toLocaleString("en-PH")}</output>}
      </Stack>
      <ActionBar count={selected.length} onClear={clear}>
        <Button
          size="sm"
          onClick={() =>
            setTotal(
              rows.reduce((sum, row) => (selected.includes(row.name) ? sum + row.amount : sum), 0),
            )
          }
        >
          Show total
        </Button>
      </ActionBar>
    </fieldset>
  );
}
