"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ActionBar,
  TableSortHead,
  TableContainer,
  ArrowUpRightIcon,
  Avatar,
  BookOpenIcon,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CheckIcon,
  Checkbox,
  Collapsible,
  CollapsibleIndicator,
  Container,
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
  Metric,
  MinusIcon,
  Pagination,
  PlusIcon,
  Progress,
  RotateCcwIcon,
  Skeleton,
  Stack,
  Status,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  Tabs,
  Text,
  TextInput,
} from "@tact-ui/react";

// Each exported function is both the rendered demo and the copyable source.
// Keep each one independent so it works in an empty React file.
export function AvatarExample() {
  const [name, setName] = useState("Mia Santos");
  return (
    <Inline style={{ width: "min(100%, 20rem)", flexWrap: "nowrap" }}>
      <Avatar name={name} size="lg" />
      <Field label="Display name" style={{ flex: 1, minWidth: 0 }}>
        <TextInput value={name} onValueChange={setName} clearable placeholder="Full name" />
      </Field>
    </Inline>
  );
}

export function ProgressExample() {
  const [done, setDone] = useState(3);
  const [steps, setSteps] = useState(true);
  const total = 5;
  const count = `${done} of ${total}`;
  return (
    <Stack style={{ width: "min(100%, 20rem)" }}>
      <Inline style={{ justifyContent: "space-between" }}>
        <Text>Website launch</Text>
        <output>{count}</output>
      </Inline>
      <Progress
        aria-label="Tasks completed"
        aria-valuetext={count}
        value={done}
        max={total}
        variant={steps ? "segmented" : "continuous"}
      />
      <Inline gap="sm" style={{ justifyContent: "space-between" }}>
        <Label style={{ display: "flex", alignItems: "center", gap: "var(--tact-space-2)" }}>
          <Switch checked={steps} onCheckedChange={setSteps} /> Show steps
        </Label>
        <Inline gap="xs">
          <IconButton aria-label="Reopen task" disabled={!done} onClick={() => setDone(done - 1)}>
            <MinusIcon />
          </IconButton>
          <IconButton
            aria-label="Complete task"
            disabled={done === total}
            onClick={() => setDone(done + 1)}
          >
            <PlusIcon />
          </IconButton>
        </Inline>
      </Inline>
    </Stack>
  );
}

export function CollapsibleExample() {
  return (
    <Collapsible
      defaultOpen
      trigger={
        <Button variant="ghost">
          <CollapsibleIndicator /> Project team
        </Button>
      }
    >
      <Stack gap="sm" style={{ padding: "var(--tact-space-3) var(--tact-space-4)" }}>
        {["Mia Santos", "Alex Reyes"].map((name) => (
          <Inline gap="sm" key={name}>
            <Avatar name={name} size="sm" aria-hidden="true" />
            {name}
          </Inline>
        ))}
      </Stack>
    </Collapsible>
  );
}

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

export function CardExample() {
  const [done, setDone] = useState(false);
  const task = (
    <Card>
      <CardHeader>
        <CardTitle>
          <Heading level={3}>Website launch</Heading>
        </CardTitle>
        <CardDescription role="status">{done ? 6 : 5} of 6 tasks complete</CardDescription>
        <CardAction>
          <IconButton
            aria-label="Open Relay"
            role="link"
            size="sm"
            nativeButton={false}
            render={<a href="/examples/relay" />}
          >
            <ArrowUpRightIcon size={16} />
          </IconButton>
        </CardAction>
      </CardHeader>
      <CardContent>Approve final copy</CardContent>
      <CardFooter>
        <Button
          aria-label="Complete task"
          aria-pressed={done}
          onClick={() => setDone(!done)}
          alternate={{
            when: done,
            content: (
              <>
                <CheckIcon /> Complete
              </>
            ),
          }}
        >
          Complete task
        </Button>
      </CardFooter>
    </Card>
  );
  const summary = (
    <Card size="sm">
      <CardHeader>
        <CardTitle>
          <Heading level={3}>Website launch</Heading>
        </CardTitle>
        <CardDescription>Publish the studio site and portfolio.</CardDescription>
      </CardHeader>
    </Card>
  );
  return (
    <div style={{ width: "100%", maxWidth: "24rem" }}>
      <Tabs
        aria-label="Card examples"
        items={[
          { value: "task", label: "With actions", content: task },
          { value: "summary", label: "Minimal", content: summary },
        ]}
      />
    </div>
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

export function TableExample() {
  const [column, setColumn] = useState("paid");
  const [ascending, setAscending] = useState(false);
  function sort(next: string) {
    setColumn(next);
    setAscending(next !== column || !ascending);
  }
  const direction = ascending ? "ascending" : "descending";
  const rows = [
    { name: "Forma", paid: 48000 },
    { name: "Northline", paid: 36000 },
    { name: "Atlas", paid: 42000 },
  ].sort(
    (a, b) =>
      (ascending ? 1 : -1) * (column === "paid" ? a.paid - b.paid : a.name.localeCompare(b.name)),
  );
  return (
    <TableContainer aria-label="Payment history">
      <Table stickyHeader aria-label="Recent payments in pesos">
        <TableHeader>
          <TableRow>
            <TableSortHead
              direction={column === "name" ? direction : undefined}
              onSort={() => sort("name")}
            >
              Customer
            </TableSortHead>
            <TableSortHead
              align="end"
              direction={column === "paid" ? direction : undefined}
              onSort={() => sort("paid")}
            >
              Paid
            </TableSortHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell align="end">₱{row.paid.toLocaleString("en-PH")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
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
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1600);
    return () => window.clearTimeout(timer);
  }, [loading]);
  return (
    <Stack style={{ width: "11rem" }}>
      <div aria-busy={loading} aria-live="polite" style={{ minHeight: "3.5rem" }}>
        {loading ? (
          <Stack gap="sm">
            <Skeleton width="7rem" height="1rem" />
            <Skeleton shape="block" width="11rem" height="1.5rem" />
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
        Replay loading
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
