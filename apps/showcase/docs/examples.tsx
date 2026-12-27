"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowUpRightIcon,
  BookOpenIcon,
  Button,
  CheckIcon,
  Checkbox,
  Container,
  Dialog,
  Divider,
  EmptyState,
  Field,
  Heading,
  IconButton,
  Inline,
  Label,
  LayeredBookIcon,
  Link,
  ListRow,
  Menu,
  Metric,
  MoreHorizontalIcon,
  Pagination,
  PlusIcon,
  RotateCcwIcon,
  Select,
  Skeleton,
  Stack,
  Status,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  TextInput,
  Tooltip,
} from "@tact-ui/react";

// Each exported function is both the rendered demo and the copyable source.
// Keep each one independent so it works in an empty React file.
export function ContainerExample() {
  const [narrow, setNarrow] = useState(true);
  return (
    <Container size={narrow ? "sm" : "lg"}>
      <Stack>
        <Heading level={3}>Reading notes</Heading>
        <Text as="p">
          A daily habit starts with a book you want to open again tomorrow. Give each page enough room to
          breathe.
        </Text>
        <Inline style={{ justifyContent: "center" }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setNarrow(!narrow)}
            alternate={{ when: narrow, content: "Widen column" }}
          >
            Narrow column
          </Button>
          <Text size="label" tone="muted" style={{ minWidth: "5ch" }}>
            {narrow ? "Small" : "Large"}
          </Text>
        </Inline>
      </Stack>
    </Container>
  );
}

export function StackExample() {
  const [compact, setCompact] = useState(false);
  return (
    <Stack gap={compact ? "xs" : "lg"}>
      <Heading level={3}>Norwegian Wood</Heading>
      <Text tone="secondary">Haruki Murakami</Text>
      <Button variant="secondary" aria-pressed={compact} onClick={() => setCompact(!compact)}>
        Compact spacing
      </Button>
    </Stack>
  );
}

export function InlineExample() {
  const [days, setDays] = useState(["Mon", "Wed", "Fri"]);
  return (
    <Inline gap="sm">
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
        <Button
          key={day}
          size="sm"
          variant="ghost"
          aria-pressed={days.includes(day)}
          onClick={() => setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day])}
        >
          {day}
        </Button>
      ))}
    </Inline>
  );
}

export function DividerExample() {
  const [details, setDetails] = useState(true);
  return (
    <Stack style={{ alignSelf: "flex-start" }}>
      <Inline>
        <Text>Reading time</Text>
        <Button
          size="sm"
          variant="secondary"
          aria-expanded={details}
          onClick={() => setDetails(!details)}
          alternate={{ when: details, content: "Hide sessions" }}
        >
          Show sessions
        </Button>
      </Inline>
      {details && (
        <>
          <Divider />
          <Text tone="secondary">Morning · 10 min</Text>
          <Text tone="secondary">Afternoon · 14 min</Text>
        </>
      )}
    </Stack>
  );
}

export function TextExample() {
  const [showAuthor, setShowAuthor] = useState(true);
  return (
    <Stack gap="sm">
      <Text size="caption" tone="muted">
        Now reading
      </Text>
      <Text as="p">The Design of Everyday Things</Text>
      <Text
        as="small"
        size="label"
        tone="secondary"
        style={{ visibility: showAuthor ? "visible" : "hidden" }}
      >
        Don Norman
      </Text>
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAuthor(!showAuthor)}
          alternate={{ when: showAuthor, content: "Hide author" }}
        >
          Show author
        </Button>
      </Inline>
    </Stack>
  );
}

export function HeadingExample() {
  const [large, setLarge] = useState(false);
  return (
    <Stack style={{ alignItems: "center" }}>
      <Heading
        level={3}
        size={large ? "display" : "title"}
        style={{ minHeight: "3.5rem", display: "grid", alignItems: "center", textAlign: "center" }}
      >
        Reading history
      </Heading>
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setLarge(!large)}
          alternate={{ when: large, content: "Use title size" }}
        >
          Use display size
        </Button>
      </Inline>
    </Stack>
  );
}

export function MetricExample() {
  const [visible, setVisible] = useState(true);
  return (
    <Stack style={{ alignItems: "center" }}>
      <Metric
        label="Paid this month"
        value={visible ? "₱126,000.00" : "Hidden"}
        style={{ textAlign: "center" }}
      />
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setVisible(!visible)}
          alternate={{ when: visible, content: "Hide amount" }}
        >
          Show amount
        </Button>
      </Inline>
    </Stack>
  );
}

export function ListRowExample() {
  const [showAuthor, setShowAuthor] = useState(true);
  return (
    <Stack>
      <ListRow
        leading={<BookOpenIcon />}
        title="The Design of Everyday Things"
        description={<span style={{ visibility: showAuthor ? "visible" : "hidden" }}>Don Norman</span>}
        trailing="22 min"
      />
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAuthor(!showAuthor)}
          alternate={{ when: showAuthor, content: "Hide author" }}
        >
          Show author
        </Button>
      </Inline>
    </Stack>
  );
}

export function StatusExample() {
  const [paid, setPaid] = useState(false);
  return (
    <Inline>
      <Text>INV-1047</Text>
      <Status role="status" tone={paid ? "success" : "warning"} style={{ minWidth: "9ch" }}>
        {paid ? "Paid" : "Pending"}
      </Status>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setPaid(!paid)}
        alternate={{ when: paid, content: "Undo payment" }}
      >
        Mark as paid
      </Button>
    </Inline>
  );
}

export function ButtonExample() {
  const [minutes, setMinutes] = useState(10);
  const [state, setState] = useState("idle");
  const saving = state === "saving";
  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(
      () => {
        if (state === "saving") setMinutes((value) => value + 5);
        setState(state === "saving" ? "logged" : "idle");
      },
      state === "saving" ? 650 : 1400,
    );
    return () => window.clearTimeout(timer);
  }, [state]);
  function changeMinutes(value: number) {
    setState("idle");
    setMinutes(value);
  }
  return (
    <Stack>
      <output>{minutes} min today</output>
      <Inline gap="sm">
        <Button
          aria-label="Log 5 min"
          loading={saving}
          focusableWhenDisabled
          onClick={() => setState("saving")}
          alternate={{
            when: state === "logged",
            content: (
              <>
                <CheckIcon />
                Logged
              </>
            ),
          }}
        >
          <PlusIcon /> Log 5 min
        </Button>
        <Button
          variant="secondary"
          disabled={saving || !minutes}
          onClick={() => changeMinutes(minutes - 5)}
        >
          Undo 5 min
        </Button>
        <Button variant="destructive" disabled={saving || !minutes} onClick={() => changeMinutes(0)}>
          Clear
        </Button>
        <Button variant="ghost" disabled={saving || minutes === 10} onClick={() => changeMinutes(10)}>
          Reset
        </Button>
      </Inline>
    </Stack>
  );
}

export function IconButtonExample() {
  const [books, setBooks] = useState(0);
  return (
    <Inline gap="sm">
      <IconButton variant="primary" aria-label="Add book" onClick={() => setBooks(books + 1)}>
        <PlusIcon />
      </IconButton>
      <output>
        {books} {books === 1 ? "book" : "books"}
      </output>
      <IconButton aria-label="Reset count" disabled={!books} onClick={() => setBooks(0)}>
        <RotateCcwIcon />
      </IconButton>
    </Inline>
  );
}

export function LinkExample() {
  return (
    <Link
      href="/examples/reader"
      style={{ display: "inline-flex", gap: "var(--tact-space-1)", alignItems: "center" }}
    >
      Open Folio <ArrowUpRightIcon size={16} />
    </Link>
  );
}

export function FieldExample() {
  const [minutes, setMinutes] = useState("0");
  const valid = /^[1-9]\d*$/.test(minutes);
  return (
    <Field
      label="Reading time"
      hint="In minutes"
      error={valid ? undefined : "Enter a whole number greater than zero."}
    >
      <TextInput value={minutes} inputMode="numeric" onValueChange={setMinutes} required />
    </Field>
  );
}

export function LabelExample() {
  const id = useId();
  return (
    <Stack gap="sm">
      <Label htmlFor={id}>Book title</Label>
      <TextInput id={id} name="title" defaultValue="The Creative Act" />
    </Stack>
  );
}

export function TextInputExample() {
  const [query, setQuery] = useState("");
  const books = ["Norwegian Wood", "The Creative Act"];
  const matches = books.filter((book) => book.toLowerCase().includes(query.toLowerCase()));
  return (
    <Stack>
      <Field label="Search books">
        <TextInput type="search" value={query} onValueChange={setQuery} placeholder="Book title" />
      </Field>
      <output>{matches.join(" · ") || "No books found"}</output>
    </Stack>
  );
}

export function CheckboxExample() {
  const [history, setHistory] = useState(true);
  const [notes, setNotes] = useState(false);
  const row = {
    display: "flex",
    gap: "var(--tact-space-2)",
    alignItems: "center",
    minHeight: "var(--tact-size-md)",
  };
  return (
    <Stack gap="none">
      <Label style={row}>
        <Checkbox
          checked={history && notes}
          indeterminate={history !== notes}
          onCheckedChange={(next) => {
            setHistory(next);
            setNotes(next);
          }}
        />{" "}
        All reading data
      </Label>
      <Label style={row}>
        <Checkbox checked={history} onCheckedChange={setHistory} /> Reading history
      </Label>
      <Label style={row}>
        <Checkbox checked={notes} onCheckedChange={setNotes} /> Session notes
      </Label>
      <Label style={row}>
        <Checkbox disabled /> Cover images unavailable
      </Label>
    </Stack>
  );
}

export function SwitchExample() {
  const [reminders, setReminders] = useState(false);
  const row = {
    display: "flex",
    gap: "var(--tact-space-2)",
    alignItems: "center",
    minHeight: "var(--tact-size-md)",
  };
  return (
    <Stack gap="none">
      <Label style={row}>
        <Switch checked={reminders} onCheckedChange={setReminders} /> Reading reminders
      </Label>
      <Label style={row}>
        <Switch disabled={!reminders} /> Remind me on weekends
      </Label>
    </Stack>
  );
}

export function SelectExample() {
  const [goal, setGoal] = useState("30");
  return (
    <Stack gap="sm">
      <Select
        aria-label="Daily goal"
        value={goal}
        onValueChange={setGoal}
        options={[
          { label: "15 minutes", value: "15" },
          { label: "30 minutes", value: "30" },
          { label: "60 minutes", value: "60" },
          { label: "Custom goal", value: "custom", disabled: true },
        ]}
      />
      <output>Weekly goal · {Number(goal) * 7} min</output>
    </Stack>
  );
}

export function DialogExample() {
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
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(name);
          setOpen(next);
        }}
      >
        <Field label="List name">
          <TextInput value={draft} onValueChange={setDraft} maxLength={60} />
        </Field>
        <Button
          disabled={!draft.trim()}
          onClick={() => {
            setName(draft.trim());
            setOpen(false);
          }}
        >
          Save name
        </Button>
      </Dialog>
    </Inline>
  );
}

export function MenuExample() {
  const [archived, setArchived] = useState(false);
  return (
    <Inline>
      <output>{archived ? "Archived" : "In library"}</output>
      <Menu
        trigger={
          <IconButton aria-label="Book actions">
            <MoreHorizontalIcon />
          </IconButton>
        }
        items={[
          { label: "Archive", disabled: archived, onClick: () => setArchived(true) },
          { label: "Restore", disabled: !archived, onClick: () => setArchived(false) },
        ]}
      />
    </Inline>
  );
}

export function TooltipExample() {
  const [count, setCount] = useState(0);
  return (
    <Inline gap="sm">
      <output>{count} min</output>
      <Tooltip content="Log time for today">
        <IconButton aria-label="Add 5 minutes" onClick={() => setCount(count + 5)}>
          <PlusIcon />
        </IconButton>
      </Tooltip>
    </Inline>
  );
}

export function TableExample() {
  const [ascending, setAscending] = useState(false);
  const rows = [
    { name: "Forma", paid: 48000 },
    { name: "Northline", paid: 36000 },
  ];
  return (
    <Table aria-label="Recent payments in pesos">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Customer</TableHead>
          <TableHead
            scope="col"
            style={{ textAlign: "end" }}
            aria-sort={ascending ? "ascending" : "descending"}
          >
            <Button size="sm" variant="ghost" onClick={() => setAscending(!ascending)}>
              Paid {ascending ? <ArrowUpIcon size={16} /> : <ArrowDownIcon size={16} />}
            </Button>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(ascending ? rows.reverse() : rows).map((row) => (
          <TableRow key={row.name}>
            <TableCell>{row.name}</TableCell>
            <TableCell style={{ textAlign: "end" }}>₱{row.paid.toLocaleString("en-PH")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function EmptyStateExample() {
  const [added, setAdded] = useState(false);
  const restore = useRef(false);
  function toggle() {
    restore.current = true;
    setAdded(!added);
  }
  function focusNext(button: HTMLElement | null) {
    if (button && restore.current) {
      button.focus();
      restore.current = false;
    }
  }
  return added ? (
    <Inline>
      <Text>Norwegian Wood</Text>
      <Button ref={focusNext} variant="secondary" size="sm" onClick={toggle}>
        Remove
      </Button>
    </Inline>
  ) : (
    <EmptyState
      icon={<LayeredBookIcon size={48} color="var(--tact-color-information)" />}
      title="No books yet"
      description="Start a reading list with a sample book."
    >
      <Button ref={focusNext} onClick={toggle}>
        Add sample book
      </Button>
    </EmptyState>
  );
}

export function SkeletonExample() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack style={{ width: "11rem" }}>
      <div aria-busy={loading} style={{ minHeight: "3.5rem" }}>
        {loading ? (
          <Stack gap="sm">
            <Skeleton width="7rem" height="1rem" />
            <Skeleton width="11rem" height="1.5rem" />
          </Stack>
        ) : (
          <Stack gap="sm">
            <Text size="label" tone="muted">
              Last opened
            </Text>
            <Text>The Creative Act</Text>
          </Stack>
        )}
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setLoading(!loading)}
        alternate={{ when: loading, content: "Show content" }}
      >
        Show placeholder
      </Button>
    </Stack>
  );
}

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
