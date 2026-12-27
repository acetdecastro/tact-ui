"use client";
import { Button, Checkbox, Label, Popover, Stack } from "@tact-ui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import "./selection.css";

// Scope selection to the rows on screen. Sorting the same records preserves selection.
export function useSelection(ids: (string | number)[], noun: string) {
  const [mode, setMode] = useState(false);
  const [selected, setSelected] = useState(new Set<string | number>());
  const [previous, setPrevious] = useState(() => new Set(ids));
  const trigger = useRef<HTMLButtonElement>(null);
  if (ids.length !== previous.size || ids.some((id) => !previous.has(id))) {
    setPrevious(new Set(ids));
    setSelected(new Set());
    if (!ids.length) setMode(false);
  }

  const clear = useCallback(() => {
    setSelected(new Set());
    setMode(false);
    trigger.current?.focus();
  }, []);
  useEffect(() => {
    if (!mode) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      // Let the focused overlay handle Escape. A toast elsewhere can also have role="dialog".
      if (
        event.target instanceof Element &&
        event.target.closest(
          '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [aria-haspopup][aria-expanded="true"]',
        )
      )
        return;
      if (document.querySelector('[role="menu"]:not([inert]), [role="listbox"]:not([inert])')) return;
      clear();
    }
    document.addEventListener("keydown", handleEscape, true);
    return () => document.removeEventListener("keydown", handleEscape, true);
  }, [mode, clear]);

  function checkbox(id: string | number, name: string) {
    return (
      <Checkbox
        aria-label={`Select ${name}`}
        checked={selected.has(id)}
        onCheckedChange={(checked) => {
          const next = new Set(selected);
          if (checked) next.add(id);
          else next.delete(id);
          setSelected(next);
        }}
      />
    );
  }
  const controls = (
    <>
      {mode && (
        <Label>
          <Checkbox
            aria-label={`Select all visible ${noun}`}
            checked={selected.size === ids.length}
            indeterminate={selected.size > 0 && selected.size < ids.length}
            onCheckedChange={(checked) => setSelected(new Set(checked ? ids : []))}
          />{" "}
          Select all
        </Label>
      )}
      <Button
        ref={trigger}
        variant="ghost"
        size="sm"
        disabled={!ids.length}
        aria-label={mode ? "Cancel selection" : `Select ${noun}`}
        onClick={mode ? clear : () => setMode(true)}
      >
        {mode ? "Cancel" : "Select"}
      </Button>
    </>
  );
  return { mode, selected, clear, checkbox, controls };
}

export function ColumnPicker({
  columns,
  hidden,
  onChange,
}: {
  columns: string[];
  hidden: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <Popover
      title="Visible columns"
      align="end"
      trigger={
        <Button size="sm" variant="ghost">
          Columns
        </Button>
      }
    >
      <Stack gap="sm">
        {columns.map((name) => (
          <Label className="column-choice" key={name}>
            <Checkbox
              checked={!hidden.includes(name)}
              onCheckedChange={(checked) =>
                onChange(checked ? hidden.filter((value) => value !== name) : [...hidden, name])
              }
            />
            {name}
          </Label>
        ))}
        <Button variant="ghost" size="sm" disabled={!hidden.length} onClick={() => onChange([])}>
          Show all
        </Button>
      </Stack>
    </Popover>
  );
}
