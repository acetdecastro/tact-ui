"use client";
import { ResponsivePanel, type PanelControl } from "./ResponsivePanel";
import { Button, Checkbox, Select, Label, Stack } from "@tact-ui/react";
import { useCallback, useMemo, useEffect, useRef, useState } from "react";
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
        variant="secondary"
        size="sm"
        disabled={!ids.length}
        aria-label={mode ? "Cancel selection" : `Select ${noun}`}
        onClick={mode ? clear : () => setMode(true)}
      >
        {mode ? "Cancel" : "Select"}
      </Button>
    </>
  );
  return { mode, selected, clear, checkbox, controls, trigger, start: () => setMode(true) };
}

export function useColumnWidths(table: string, defaults: Record<string, number>, hidden: string[]) {
  const columns = useMemo(() => Object.keys(defaults), [defaults]);
  const initial = { order: columns, pinned: "", compact: false };
  const [layout, setLayout] = useState(initial);
  const [chosen, choose] = useState(columns[0]);
  const layoutKey = `tact-layout-${table}`;
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(layoutKey) || "null");
      if (
        Array.isArray(saved?.order) &&
        saved.order.length === Object.keys(defaults).length &&
        Object.keys(defaults).every((name) => saved.order.includes(name))
      ) {
        setLayout({
          order: saved.order,
          pinned: typeof saved.pinned === "string" ? saved.pinned : "",
          compact: saved.compact === true,
        });
        return;
      }
    } catch {
      /* Storage may be unavailable. */
    }
    setLayout({ order: Object.keys(defaults), pinned: "", compact: false });
  }, [layoutKey, defaults]);
  function arrange(next: typeof initial) {
    setLayout(next);
    try {
      sessionStorage.setItem(layoutKey, JSON.stringify(next));
    } catch {
      /* Tab storage is optional. */
    }
  }
  const key = `tact-widths-${table}`;
  const [widths, setWidths] = useState<Record<string, number>>({});
  useEffect(() => {
    try {
      const raw = JSON.parse(sessionStorage.getItem(key) || "{}");
      setWidths(
        Object.fromEntries(
          Object.entries<number>(raw).filter(
            ([name, n]) => Object.hasOwn(defaults, name) && Number.isFinite(n) && n >= 5 && n <= 60,
          ),
        ),
      );
    } catch {
      setWidths({});
    }
  }, [key, defaults]);
  const save = useCallback(
    (next: Record<string, number>) => {
      setWidths(next);
      try {
        sessionStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* In-memory resizing remains available. */
      }
    },
    [key],
  );
  const visible = useMemo(() => columns.filter((name) => !hidden.includes(name)), [columns, hidden]);
  const movable = useMemo(
    () => layout.order.filter((name) => visible.includes(name) && name !== "Actions"),
    [layout.order, visible],
  );
  const active = movable.includes(chosen) ? chosen : movable[0];
  const pinned = movable.includes(layout.pinned) ? layout.pinned : undefined;
  const free = movable.filter((name) => name !== pinned);
  const index = free.indexOf(active);
  function move(by: number) {
    const other = free[index + by];
    if (!other || index < 0) return;
    arrange({
      ...layout,
      order: layout.order.map((name) => (name === other ? active : name === active ? other : name)),
    });
  }
  const min = useCallback((name: string) => Math.max(8, Math.round(defaults[name] * 0.75)), [defaults]);
  const max = useCallback((name: string) => Math.min(60, Math.round(defaults[name] * 1.5)), [defaults]);
  const onColumnResize = useCallback(
    (name: string, delta: number) =>
      save({
        ...widths,
        [name]: Math.min(max(name), Math.max(min(name), (widths[name] ?? defaults[name]) + delta)),
      }),
    [save, widths, defaults, min, max],
  );
  const total = visible.reduce((sum, name) => sum + (widths[name] ?? defaults[name]), 0);
  return {
    tableProps: {
      columns,
      order: layout.order,
      pinned,
      resizable: movable,
      density: layout.compact ? ("compact" as const) : ("regular" as const),
      onColumnResize,
    },
    style: (name: string) =>
      Object.keys(widths).length
        ? { width: `${((widths[name] ?? defaults[name]) * 100) / total}%` }
        : undefined,
    controls: (
      <div className="column-sizes">
        <Stack gap="sm">
          <Label className="column-choice">
            <Checkbox
              checked={layout.compact}
              onCheckedChange={(compact) => arrange({ ...layout, compact })}
            />
            Compact rows
          </Label>
          <Select
            size="sm"
            aria-label="Arrange column"
            value={active}
            onValueChange={choose}
            options={movable.map((value) => ({ value, label: value }))}
          />
          <div className="flex gap-1">
            <Button size="sm" variant="secondary" disabled={index <= 0} onClick={() => move(-1)}>
              Earlier
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={index < 0 || index === free.length - 1}
              onClick={() => move(1)}
            >
              Later
            </Button>
            <Button
              size="sm"
              variant="secondary"
              aria-pressed={pinned === active}
              onClick={() => arrange({ ...layout, pinned: pinned === active ? "" : active })}
            >
              {pinned === active ? "Unpin" : "Pin"}
            </Button>
          </div>
          <Button size="sm" variant="ghost" onClick={() => arrange(initial)}>
            Reset layout
          </Button>
          {visible
            .filter((name) => name !== "Actions")
            .map((name) => (
              <label className="column-width" key={name}>
                {name}
                <input
                  type="range"
                  aria-label={`Resize ${name}`}
                  min={min(name)}
                  max={max(name)}
                  value={widths[name] ?? defaults[name]}
                  onChange={(event) => save({ ...widths, [name]: event.target.valueAsNumber })}
                />
              </label>
            ))}
          <Button
            variant="ghost"
            size="sm"
            disabled={!Object.keys(widths).length}
            onClick={() => save({})}
          >
            Reset widths
          </Button>
        </Stack>
      </div>
    ),
  };
}

export function ColumnPicker({
  panel,
  widths,
  columns,
  hidden,
  onChange,
}: {
  panel?: PanelControl;
  widths: React.ReactNode;
  columns: string[];
  hidden: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <ResponsivePanel
      {...panel}
      title="Visible columns"
      align="end"
      trigger={
        <Button size="sm" variant="secondary">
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
        {widths}
      </Stack>
    </ResponsivePanel>
  );
}
