"use client";
import { useDemo, sandboxStore } from "./demo";
import { Button, TextInput, IconButton, TrashIcon, Popover, Stack } from "@tact-ui/react";
import { useState } from "react";
import { createDemoStore, useDemoState } from "./demo-storage";

type View = {
  name: string;
  search: string;
  order: string;
  hidden: string[];
  filters: Record<string, string>;
  customers: string[];
};
function views(key: string) {
  return createDemoStore<View[]>("sessionStorage", key, [], (raw) =>
    Array.isArray(raw)
      ? raw.filter(
          (v) =>
            typeof v?.name === "string" &&
            typeof v.search === "string" &&
            typeof v.order === "string" &&
            Array.isArray(v.hidden) &&
            Array.isArray(v.customers) &&
            [...v.hidden, ...v.customers].every((item) => typeof item === "string") &&
            v.filters &&
            typeof v.filters === "object" &&
            Object.values(v.filters).every((item) => typeof item === "string"),
        )
      : [],
  );
}
export const relayViews = views("tact.relay.taskViews");
const invoices = views("tact.ledger.invoiceViews");
const taskSandbox = sandboxStore<View[]>("relay", "relay.views", [], (raw) =>
  Array.isArray(raw) ? raw : [],
);
const invoiceSandbox = sandboxStore<View[]>("ledger", "ledger.views", [], (raw) =>
  Array.isArray(raw) ? raw : [],
);
export function SavedViews({
  scope,
  current,
  restore,
}: {
  scope: "tasks" | "invoices";
  current: Omit<View, "name">;
  restore: (view: View) => void;
}) {
  const [items, write, temporary] = useDemoState(
    useDemo(scope === "tasks" ? "relay" : "ledger").sandbox
      ? scope === "tasks"
        ? taskSandbox
        : invoiceSandbox
      : scope === "tasks"
        ? relayViews
        : invoices,
  );
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const title = name.trim();
  const exists = items.some((v) => v.name.toLowerCase() === title.toLowerCase());
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      title="Saved views"
      align="end"
      description={
        temporary
          ? "Storage unavailable. Views last until reload."
          : scope === "tasks"
            ? "Available in this tab until sign-out."
            : "Available in this tab."
      }
      trigger={
        <Button variant="secondary" size="sm">
          Views
        </Button>
      }
    >
      <Stack gap="sm">
        {items.map((v) => (
          <div key={v.name} className="saved-view">
            <Button
              variant="ghost"
              onClick={() => {
                restore(v);
                setOpen(false);
              }}
            >
              {v.name}
            </Button>
            <IconButton
              aria-label={`Delete view ${v.name}`}
              onClick={() => write(items.filter((item) => item.name !== v.name))}
            >
              <TrashIcon size={16} />
            </IconButton>
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title || exists) return;
            write([...items, { ...current, name: title }]);
            setName("");
          }}
        >
          <Stack gap="sm">
            <TextInput
              aria-label="View name"
              placeholder="View name"
              maxLength={48}
              value={name}
              onValueChange={setName}
            />
            {exists && <span role="alert">Choose a different name.</span>}
            <Button size="sm" type="submit" disabled={!title || exists}>
              Save current view
            </Button>
          </Stack>
        </form>
      </Stack>
    </Popover>
  );
}
