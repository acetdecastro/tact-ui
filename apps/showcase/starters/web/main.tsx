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
  Inline,
  ListRow,
  Metric,
  Notice,
  NumberField,
  PlusIcon,
  SearchIcon,
  scrollbarRef,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  ToastProvider,
  useToast,
} from "@tact-ui/react";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { PlaceCard } from "./PlaceCard";
import { SharedWaitlist } from "./shared";
import { type Party, useWaitlist, type WaitlistModel } from "./waitlist";

function PartyForm({
  add,
  busy,
  draft,
  error,
  guest,
}: {
  add: (party: Party) => void;
  busy: boolean;
  draft?: Party;
  error?: string;
  guest: RefObject<HTMLInputElement | null>;
}) {
  const [id] = useState(() => draft?.id ?? crypto.randomUUID());
  const [name, setName] = useState(draft?.name ?? "");
  const [size, setSize] = useState<number | null>(draft?.size ?? 2);
  const valid =
    Boolean(name.trim()) && size !== null && Number.isInteger(size) && size >= 1 && size <= 12;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (busy || !valid || size === null) return;
        add({ id, name: name.trim(), size, seated: false });
      }}
    >
      <Stack>
        <Field label="Guest name">
          <TextInput
            ref={guest}
            readOnly={busy || !!draft}
            autoComplete="off"
            maxLength={80}
            required
            value={name}
            onValueChange={setName}
          />
        </Field>
        <Field label="Party size" hint="1 to 12 guests">
          <NumberField
            readOnly={busy || !!draft}
            value={size}
            onValueChange={setSize}
            min={1}
            max={12}
          />
        </Field>
        <Notice message={error} role="alert" tone="error" />
        <div className="tact-dialog-footer">
          <DialogClose disabled={busy} variant="ghost">
            Cancel
          </DialogClose>
          <Button type="submit" loading={busy} disabled={!valid} focusableWhenDisabled={busy}>
            {draft ? "Retry join" : "Join waitlist"}
          </Button>
        </div>
      </Stack>
    </form>
  );
}

function LocalWaitlist() {
  return <Waitlist {...useWaitlist()} />;
}

function Waitlist({ parties, save, error, refresh, pending, access }: WaitlistModel) {
  const busy = !!pending;
  const viewer = access?.role === "viewer";
  const [view, setView] = useState("waiting");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(!!access?.draft);
  const opener = useRef<HTMLButtonElement>(null);
  const guest = useRef<HTMLInputElement>(null);
  const toast = useToast();
  function confirm(title: string, tone: "success" | "information" = "success") {
    toast.add({ id: "waitlist", title, tone });
  }
  const search = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const reloadButton = useRef<HTMLButtonElement>(null);
  const clear = useRef<HTMLButtonElement>(null);
  const selectedStatus = () =>
    status.current?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]') ?? null;
  const [focusStatus] = useState(!!access && !adding);
  useEffect(() => {
    if (focusStatus) status.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }, [focusStatus]);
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
  const firstParty = !viewer && !error && !seated && !term && !waiting.count;
  const addParty = !viewer && (
    <Button
      ref={opener}
      aria-haspopup="dialog"
      aria-expanded={adding}
      disabled={busy || Boolean(error)}
      onClick={() => setAdding(true)}
      data-kubai-trigger
    >
      <PlusIcon motion />
      Add party
    </Button>
  );

  async function moveParty(party: Party, trigger: HTMLElement) {
    const row = trigger.closest("li");
    const next = row?.nextElementSibling ?? row?.previousElementSibling;
    const saved = await save({ action: "move", id: party.id, seated: !party.seated });
    if (saved) confirm(`${party.name} ${seated ? "returned to the waitlist" : "was seated"}.`);
    requestAnimationFrame(() => {
      // Don't steal focus if the host navigated elsewhere while waiting.
      if (document.activeElement !== document.body && document.activeElement !== trigger) return;
      (saved && next?.isConnected ? next.querySelector("button") : selectedStatus())?.focus();
    });
  }

  async function reload() {
    if (await refresh()) {
      requestAnimationFrame(() => selectedStatus()?.focus());
      if (access) confirm("Waitlist refreshed.");
    }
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
      {access && (
        <Inline gap="sm">
          <Text size="label" tone="secondary">
            {viewer ? "Shared · Read only" : "Shared · Host"}
          </Text>
          <Button
            ref={reloadButton}
            variant="secondary"
            size="sm"
            focusableWhenDisabled
            loading={pending?.action === "refresh"}
            disabled={busy}
            onClick={reload}
          >
            Refresh
          </Button>
          <Button variant="ghost" size="sm" disabled={busy} onClick={access.signOut}>
            Sign out
          </Button>
        </Inline>
      )}
      <Dialog
        title="Add a party"
        description={
          access
            ? "All hosts will see this party on the shared list."
            : "The party will join the end of the waitlist on this device."
        }
        size="sm"
        open={adding}
        onOpenChange={(open) => {
          if (busy) return;
          setAdding(open);
          if (!open) access?.cancelDraft();
        }}
        initialFocus={guest}
        finalFocus={() =>
          opener.current?.disabled ? (reloadButton.current ?? selectedStatus()) : opener.current
        }
      >
        <PartyForm
          guest={guest}
          busy={busy}
          draft={access?.draft}
          error={error}
          add={async (party) => {
            const latest = await save({ action: "add", party });
            if (!latest) return;
            const current = latest.find((item) => item.id === party.id);
            setView(current?.seated ? "seated" : "waiting");
            setQuery("");
            setAdding(false);
            if (!current) confirm(`${party.name} joined and is no longer on the list.`, "information");
            else if (current.seated) confirm(`${party.name} is already seated.`, "information");
            else confirm(`${party.name} joined the waitlist.`);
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
          message={adding ? undefined : error}
          tone="error"
          role="alert"
          action={
            !access && (
              <Button variant="secondary" onClick={reload}>
                Retry
              </Button>
            )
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
                    !viewer && (
                      <Button
                        loading={pending?.action === "move" && pending.id === party.id}
                        disabled={busy || Boolean(error)}
                        variant="secondary"
                        aria-label={`${seated ? "Return" : "Seat"} ${party.name}`}
                        onClick={(event) => moveParty(party, event.currentTarget)}
                      >
                        {seated ? "Return" : "Seat"}
                      </Button>
                    )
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
                    : viewer
                      ? "Refresh to check for new arrivals."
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
          description={
            access
              ? "Remove all seated names for every host. Waiting parties will stay."
              : "Remove all seated names from this device. Waiting parties will stay."
          }
          destructive
          trigger={
            !viewer && seated && visible.length > 0 && !term ? (
              <Button
                loading={pending?.action === "clear"}
                disabled={busy || Boolean(error)}
                ref={clear}
                variant="ghost"
              >
                Clear seated parties
              </Button>
            ) : undefined
          }
          finalFocus={() =>
            clear.current && !clear.current.disabled ? clear.current : selectedStatus()
          }
          confirmLabel="Clear seated"
          onConfirm={async () => {
            if (await save({ action: "clear" })) {
              confirm("Cleared seated parties.");
              requestAnimationFrame(() => selectedStatus()?.focus());
            }
          }}
        />
      </Stack>
      <Text size="label" tone="secondary">
        {access
          ? "Refresh to see changes from other hosts."
          : "Saved in this browser only. Clear seated parties at the end of service."}
      </Text>
    </Stack>
  );
}

function App() {
  useEffect(() => scrollbarRef(document.documentElement), []);
  return location.pathname === "/shared" ? (
    <SharedWaitlist>
      {(model) => (
        <ToastProvider limit={1}>
          <Waitlist {...model} />
        </ToastProvider>
      )}
    </SharedWaitlist>
  ) : (
    <ToastProvider limit={1}>
      <LocalWaitlist />
    </ToastProvider>
  );
}

const host = document.getElementById("app");
if (host) createRoot(host).render(<App />);
