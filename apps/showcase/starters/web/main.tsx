import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import "./style.css";
import {
  AlertDialog,
  Button,
  Dialog,
  DialogClose,
  EmptyState,
  Field,
  Heading,
  ListRow,
  Metric,
  Notice,
  NumberField,
  PlusIcon,
  SearchIcon,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
} from "@tact-ui/react";
import { useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { type Party, useWaitlist } from "./waitlist";

function AddParty({ add, error }: { add: (party: Party) => boolean; error?: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [size, setSize] = useState<number | null>(2);
  const guest = useRef<HTMLInputElement>(null);
  const valid =
    Boolean(name.trim()) && size !== null && Number.isInteger(size) && size >= 1 && size <= 12;
  return (
    <Dialog
      title="Add a party"
      description="The party will join the end of the waitlist on this device."
      size="sm"
      open={open}
      initialFocus={guest}
      onOpenChange={(next) => {
        if (next) {
          setName("");
          setSize(2);
        }
        setOpen(next);
      }}
      trigger={
        <Button disabled={Boolean(error)}>
          <PlusIcon />
          Add party
        </Button>
      }
      footer={
        <>
          <DialogClose variant="ghost">Cancel</DialogClose>
          <Button form="party" type="submit" disabled={!valid}>
            Join waitlist
          </Button>
        </>
      }
    >
      <form
        id="party"
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid || size === null) return;
          if (add({ id: crypto.randomUUID(), name: name.trim(), size, seated: false })) {
            setOpen(false);
          }
        }}
      >
        <Stack>
          <Field label="Guest name">
            <TextInput
              ref={guest}
              autoComplete="off"
              maxLength={80}
              required
              value={name}
              onValueChange={setName}
            />
          </Field>
          <Field label="Party size" hint="1 to 12 guests">
            <NumberField value={size} onValueChange={setSize} min={1} max={12} />
          </Field>
          <Notice message={error} role="alert" tone="error" />
        </Stack>
      </form>
    </Dialog>
  );
}

function Waitlist() {
  const { parties, save, error, refresh } = useWaitlist();
  const [view, setView] = useState("waiting");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const clear = useRef<HTMLButtonElement>(null);
  const selectedStatus = () =>
    status.current?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]') ?? null;
  const waiting = useMemo(() => {
    let count = 0;
    let guests = 0;
    for (const party of parties) {
      if (party.seated) continue;
      count++;
      guests += party.size;
    }
    return { count, guests };
  }, [parties]);
  const seated = view === "seated";
  const term = query.trim().toLocaleLowerCase();
  const visible = parties.filter(
    (party) => party.seated === seated && party.name.toLocaleLowerCase().includes(term),
  );

  function moveParty(party: Party, trigger: HTMLElement) {
    const saved = save((all) =>
      all.map((item) => (item.id === party.id ? { ...item, seated: !seated } : item)),
    );
    if (!saved) return;
    setMessage(`${party.name} ${seated ? "returned to the waitlist" : "was seated"}.`);
    // The current row is about to disappear. Stay in the list when possible.
    const row = trigger.closest("li");
    const next = row?.nextElementSibling ?? row?.previousElementSibling;
    (next?.querySelector("button") ?? selectedStatus())?.focus();
  }

  return (
    <Stack gap="lg">
      <header>
        <div>
          <strong>Rezly</strong>
          <Heading size="title" level={1}>
            Waitlist
          </Heading>
        </div>
        <AddParty
          error={error}
          add={(party) => {
            if (!save((all) => [...all, party])) return false;
            setView("waiting");
            setQuery("");
            setMessage(`${party.name} joined the waitlist.`);
            return true;
          }}
        />
      </header>
      <div className="totals">
        <Metric label="Parties waiting" value={waiting.count} />
        <Metric label="Guests waiting" value={waiting.guests} />
      </div>
      <Stack gap="sm">
        <SegmentedControl
          ref={status}
          aria-label="Party status"
          value={view}
          onValueChange={setView}
          options={[
            { value: "waiting", label: "Waiting" },
            { value: "seated", label: "Seated" },
          ]}
        />
        <TextInput
          ref={search}
          leading={<SearchIcon size={16} />}
          type="search"
          aria-label="Find a guest"
          placeholder="Find a guest"
          value={query}
          clearable
          onValueChange={setQuery}
        />
        <span className="announcement" role="status">
          {message}
        </span>
        <Notice
          message={error}
          tone="error"
          role="alert"
          action={
            <Button
              variant="secondary"
              onClick={() => {
                if (refresh()) selectedStatus()?.focus();
              }}
            >
              Retry
            </Button>
          }
        />
        {visible.length > 0 ? (
          <ul>
            {visible.map((party) => (
              <li key={party.id}>
                <ListRow
                  title={party.name}
                  description={`${party.size} ${party.size === 1 ? "guest" : "guests"}`}
                  trailing={
                    <Button
                      variant="secondary"
                      aria-label={`${seated ? "Return" : "Seat"} ${party.name}`}
                      onClick={(event) => moveParty(party, event.currentTarget)}
                    >
                      {seated ? "Return" : "Seat"}
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          !error && (
            <EmptyState
              state={term ? "filtered" : "first-use"}
              title={term ? "No matching guests" : seated ? "No parties seated" : "Nobody waiting"}
              description={
                term
                  ? "Check the name or clear the search."
                  : seated
                    ? "Seated parties appear here until you clear them."
                    : "Add a party when guests arrive."
              }
            >
              {term && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                >
                  Clear search
                </Button>
              )}
            </EmptyState>
          )
        )}
        <AlertDialog
          title="Clear seated parties?"
          description="Remove all seated names from this device. Waiting parties will stay."
          destructive
          trigger={
            seated && visible.length > 0 && !term ? (
              <Button ref={clear} variant="ghost">
                Clear seated parties
              </Button>
            ) : undefined
          }
          finalFocus={() => clear.current ?? selectedStatus()}
          confirmLabel="Clear seated"
          onConfirm={() => {
            if (save((all) => all.filter((item) => !item.seated))) setMessage("Cleared seated parties.");
          }}
        />
      </Stack>
      <Text size="label" tone="secondary">
        Saved in this browser only. Clear seated parties at the end of service.
      </Text>
    </Stack>
  );
}

const host = document.getElementById("app");
if (host) createRoot(host).render(<Waitlist />);
