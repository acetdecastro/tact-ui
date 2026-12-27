"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ChevronRightIcon, SearchIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Collapsible, CollapsibleIndicator, type CollapsibleProps } from "./collapsible.js";
import { Dialog } from "./dialog.js";
import { TextInput } from "./input.js";

export function Breadcrumbs({
  items,
  "aria-label": label = "Breadcrumb",
  className,
  ...props
}: Omit<ComponentProps<"nav">, "children"> & { items: readonly ReactNode[] }) {
  return (
    <nav aria-label={label} className={cn("tact-crumbs", className)} {...props}>
      <ol>
        {items.map((item, index) => (
          <li
            key={String(index) + String(item)}
            aria-current={index === items.length - 1 ? "page" : undefined}
          >
            {index > 0 && <ChevronRightIcon size={16} />}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Sidebar({
  collapsed = false,
  className,
  ...props
}: ComponentProps<"aside"> & { collapsed?: boolean }) {
  return (
    <aside
      data-collapsed={collapsed}
      className={cn("tact-sidebar tact-scrollbar", className)}
      {...props}
    />
  );
}

export function NavigationGroup({
  label,
  icon,
  active,
  className,
  children,
  ...props
}: Omit<CollapsibleProps, "trigger"> & { label: string; icon?: ReactNode; active?: boolean }) {
  return (
    <Collapsible
      {...props}
      className={cn("tact-nav-group", className)}
      trigger={
        <Button variant="ghost" data-active={active}>
          {icon}
          <span>{label}</span>
          <CollapsibleIndicator className="tact-nav-caret" />
        </Button>
      }
    >
      <ul aria-label={label}>{children}</ul>
    </Collapsible>
  );
}

export type Command = { id: string; label: string; keywords?: string; onSelect: () => void };
export interface CommandPaletteProps {
  commands: readonly Command[];
  trigger: React.ReactElement;
  title?: string;
  shortcut?: boolean;
}
export function CommandPalette({
  commands,
  trigger,
  title = "Commands",
  shortcut = false,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!shortcut) return;
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;
      if (!open && document.querySelector('[aria-modal="true"],[role="menu"],[role="listbox"]')) return;
      event.preventDefault();
      setQuery("");
      setOpen(!open);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [shortcut, open]);
  const results = commands.filter((item) =>
    `${item.label} ${item.keywords ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function run(command: Command) {
    setOpen(false);
    command.onSelect();
  }
  return (
    <Dialog
      title={title}
      trigger={trigger}
      open={open}
      initialFocus={input}
      onOpenChange={(next) => {
        if (next) setQuery("");
        setOpen(next);
      }}
    >
      <TextInput
        ref={input}
        type="search"
        aria-label="Search commands"
        leading={<SearchIcon />}
        value={query}
        placeholder="Search commands"
        onValueChange={setQuery}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter" && results[0]) {
            e.preventDefault();
            run(results[0]);
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            list.current
              ?.querySelector<HTMLButtonElement>(
                e.key === "ArrowDown" ? "button:first-child" : "button:last-child",
              )
              ?.focus();
          }
        }}
      />
      <div className="tact-command-list tact-scrollbar" ref={list}>
        {!results.length && <p role="status">No matching commands</p>}
        {results.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            onClick={() => run(item)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              const next =
                e.key === "ArrowDown"
                  ? e.currentTarget.nextElementSibling
                  : e.currentTarget.previousElementSibling;
              (next instanceof HTMLElement ? next : input.current)?.focus();
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </Dialog>
  );
}
