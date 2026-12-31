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
  ToastProvider,
  useToast,
} from "@tact-ui/react";
import { type RefObject, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { PlaceCard } from "./PlaceCard";
import { type Party, useWaitlist } from "./waitlist";

function PartyForm({
  add,
  error,
  guest,
}: {
  add: (party: Party) => void;
  error?: string;
  guest: RefObject<HTMLInputElement | null>;
}) {
  const [name, setName] = useState("");
  const [size, setSize] = useState<number | null>(2);
  const valid =
    Boolean(name.trim()) && size !== null && Number.isInteger(size) && size >= 1 && size <= 12;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid || size === null) return;
        add({ id: crypto.randomUUID(), name: name.trim(), size, seated: false });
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
        <div className="tact-dialog-footer">
          <DialogClose variant="ghost">Cancel</DialogClose>
          <Button type="submit" disabled={!valid}>
            Join waitlist
          </Button>
        </div>
      </Stack>
    </form>
  );
}

function Waitlist() {
  const { parties, save, error, refresh } = useWaitlist();
  const [view, setView] = useState("waiting");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const guest = useRef<HTMLInputElement>(null);
  const toast = useToast();
  function confirm(title: string) {
    toast.add({ id: "waitlist", title, tone: "success" });
  }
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

  // Keep a single action and a stable dialog as the first guest joins.
  const firstParty = !error && !seated && !term && !waiting.count;
  const addParty = (
    <Button
      ref={opener}
      aria-haspopup="dialog"
      aria-expanded={adding}
      disabled={Boolean(error)}
      onClick={() => setAdding(true)}
      data-kubai-trigger
    >
      <PlusIcon motion />
      Add party
    </Button>
  );

  function moveParty(party: Party, trigger: HTMLElement) {
    const saved = save((all) =>
      all.map((item) => (item.id === party.id ? { ...item, seated: !seated } : item)),
    );
    if (!saved) return;
    confirm(`${party.name} ${seated ? "returned to the waitlist" : "was seated"}.`);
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
        {!firstParty && addParty}
      </header>
      <Dialog
        title="Add a party"
        description="The party will join the end of the waitlist on this device."
        size="sm"
        open={adding}
        onOpenChange={setAdding}
        initialFocus={guest}
        finalFocus={opener}
      >
        <PartyForm
          guest={guest}
          error={error}
          add={(party) => {
            if (!save((all) => [...all, party])) return;
            setView("waiting");
            setQuery("");
            setAdding(false);
            confirm(`${party.name} joined the waitlist.`);
          }}
        />
      </Dialog>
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
        {(parties.length > 0 || query) && (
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
        )}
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
          <ul key={view} className="queue">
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
              key={view}
              className="queue"
              icon={firstParty ? <PlaceCard /> : undefined}
              state={term ? "filtered" : "first-use"}
              title={term ? "No matching guests" : seated ? "No parties seated" : "Nobody waiting"}
              description={
                term
                  ? "Check the name or clear the search."
                  : seated
                    ? "Seated parties appear here until you clear them."
                    : "Track walk-ins as they arrive."
              }
            >
              {term ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                >
                  Clear search
                </Button>
              ) : seated ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setView("waiting");
                    requestAnimationFrame(() => selectedStatus()?.focus());
                  }}
                >
                  Show waiting
                </Button>
              ) : (
                addParty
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
            if (save((all) => all.filter((item) => !item.seated))) confirm("Cleared seated parties.");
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
if (host)
  createRoot(host).render(
    <ToastProvider limit={1}>
      <Waitlist />
    </ToastProvider>,
  );
