"use client";

import {
  AlertDialog,
  ArrowUpRightIcon,
  Button,
  Dialog,
  DialogClose,
  Drawer,
  Field,
  FilterIcon,
  IconButton,
  Inline,
  Label,
  Link,
  Menu,
  MoreHorizontalIcon,
  Notice,
  PlusIcon,
  Popover,
  PopoverClose,
  RotateCcwIcon,
  Stack,
  Switch,
  Text,
  TextInput,
  ToastProvider,
  Tooltip,
  TooltipProvider,
  TrashIcon,
} from "@tact-ui/react";
import { useId, useRef, useState } from "react";

export function PopoverExample() {
  const [completed, setCompleted] = useState(false);
  const toggle = useRef<HTMLElement>(null);
  return (
    <Inline>
      <Popover
        title="Task filters"
        description="Changes apply immediately."
        initialFocus={toggle}
        trigger={
          <Button variant="secondary">
            <FilterIcon /> Filters
          </Button>
        }
      >
        <Label style={{ display: "flex", alignItems: "center", gap: "var(--tact-space-2)" }}>
          <Switch ref={toggle} checked={completed} onCheckedChange={setCompleted} />
          Show completed tasks
        </Label>
        <PopoverClose variant="primary">Done</PopoverClose>
      </Popover>
      <output style={{ minWidth: "10ch" }}>{completed ? "5 tasks" : "2 open tasks"}</output>
    </Inline>
  );
}

export function DialogExample() {
  const form = useId();
  const field = useRef(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Reading list");
  const [draft, setDraft] = useState(name);
  return (
    <Inline>
      <output>{name}</output>
      <Dialog
        title="Rename list"
        description="Only this list will change."
        trigger={<Button>Rename</Button>}
        size="sm"
        initialFocus={field}
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(name);
          setOpen(next);
        }}
        footer={
          <>
            <DialogClose variant="ghost">Cancel</DialogClose>
            <Button type="submit" form={form} disabled={!draft.trim()}>
              Save name
            </Button>
          </>
        }
      >
        <form
          id={form}
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setName(draft.trim());
            setOpen(false);
          }}
        >
          <Field label="List name">
            <TextInput ref={field} value={draft} onValueChange={setDraft} maxLength={60} />
          </Field>
        </form>
      </Dialog>
    </Inline>
  );
}

export function AlertDialogExample() {
  const [minutes, setMinutes] = useState(45);
  return (
    <Stack gap="sm">
      <Inline>
        <output>Daily goal · {minutes} min</output>
        <IconButton aria-label="Add 5 minutes" onClick={() => setMinutes(minutes + 5)}>
          <PlusIcon />
        </IconButton>
      </Inline>
      <AlertDialog
        trigger={<Button variant="secondary">Reset daily goal</Button>}
        title="Reset reading goal?"
        description="Your daily goal will return to 30 minutes. Your reading history will stay intact."
        confirmLabel="Reset goal"
        destructive
        onConfirm={() => setMinutes(30)}
      />
    </Stack>
  );
}

export function DrawerExample() {
  return (
    <Drawer
      title="Your library"
      trigger={<Button>Open library</Button>}
      side="right"
      size="sm"
      footer={<DialogClose>Done</DialogClose>}
    >
      <Stack gap="sm">
        <Text tone="muted" size="label">
          Continue reading
        </Text>
        <Link href="/examples/reader">The Creative Act</Link>
        <Text tone="secondary">Rick Rubin · 14 min today</Text>
      </Stack>
    </Drawer>
  );
}

export function MenuExample() {
  const [archived, setArchived] = useState(false);
  return (
    <Inline>
      <output>{archived ? "Archived" : "In library"}</output>
      <Menu
        align="end"
        trigger={
          <IconButton aria-label="Book actions">
            <MoreHorizontalIcon />
          </IconButton>
        }
        items={[
          { type: "label", label: "The Creative Act" },
          { label: "Open reader", href: "/examples/reader", icon: <ArrowUpRightIcon size={16} /> },
          {
            label: "Restore",
            disabled: !archived,
            onClick: () => setArchived(false),
            icon: <RotateCcwIcon size={16} />,
          },
          { type: "separator" },
          {
            label: "Archive",
            disabled: archived,
            destructive: true,
            onClick: () => setArchived(true),
            icon: <TrashIcon size={16} />,
          },
        ]}
      />
    </Inline>
  );
}

export function TooltipExample() {
  const [count, setCount] = useState(0);
  return (
    <TooltipProvider delay={400} timeout={500}>
      <Inline gap="sm">
        <output>{count} min</output>
        <Tooltip content="Log time for today">
          <IconButton aria-label="Add 5 minutes" onClick={() => setCount(count + 5)}>
            <PlusIcon />
          </IconButton>
        </Tooltip>
        <Tooltip content="Return to zero" side="right" sideOffset={8}>
          <IconButton aria-label="Reset minutes" onClick={() => setCount(0)}>
            <RotateCcwIcon />
          </IconButton>
        </Tooltip>
      </Inline>
    </TooltipProvider>
  );
}

export function NoticeExample() {
  const [minutes, setMinutes] = useState(10);
  const [show, setShow] = useState(false);
  const log = useRef<HTMLButtonElement>(null);
  function dismiss() {
    setShow(false);
    log.current?.focus();
  }
  return (
    <Stack>
      <Inline>
        <Text>{minutes} min today</Text>
        <Button
          ref={log}
          onClick={() => {
            setMinutes(minutes + 5);
            setShow(true);
          }}
        >
          <PlusIcon /> Log 5 min
        </Button>
      </Inline>
      <Notice
        tone="success"
        message={show ? `5 min logged · ${minutes} min total` : null}
        onDismiss={dismiss}
        action={
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setMinutes(minutes - 5);
              dismiss();
            }}
          >
            Undo
          </Button>
        }
      />
    </Stack>
  );
}

export function ToastExample() {
  const [details, setDetails] = useState(false);
  return (
    <ToastProvider countdown timeout={5000}>
      {(toast) => {
        function showSync() {
          setDetails(false);
          toast.add({
            id: "sync",
            tone: "success",
            title: "Library synced",
            actionProps: {
              children: "Details",
              onClick: () => {
                toast.close("sync");
                setDetails(true);
              },
            },
          });
        }

        function showStack() {
          // Start this preview in order even if the sync message is already visible.
          toast.close();
          toast.add({
            id: "import",
            tone: "warning",
            title: "Reading list imported",
            description:
              "One book is still downloading. Keep this tab open to finish saving it offline.",
          });
          toast.add({
            id: "bookmark",
            tone: "information",
            title: "Bookmark saved",
            description: "The Creative Act · Page 84",
          });
          showSync();
        }

        return (
          <Stack gap="sm">
            <Inline gap="sm">
              <Button onClick={showSync}>Preview notification</Button>
              <Button variant="secondary" onClick={showStack}>
                Preview stack
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setDetails(false);
                  toast.add({ id: "sync", tone: "error", title: "Sync failed. Retrying soon." });
                }}
              >
                Preview failed sync
              </Button>
            </Inline>
            {details && <output>Synced 3 books and 12 reading sessions.</output>}
          </Stack>
        );
      }}
    </ToastProvider>
  );
}
