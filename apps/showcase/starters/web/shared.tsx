import { Button, Field, Heading, Notice, Stack, Text, TextInput } from "@tact-ui/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { type Change, type Party, validParties, type WaitlistModel } from "./waitlist";

type Session = { token: string; role: "host" | "viewer" };
type Snapshot = { version: number; parties: Party[] };
type View = Session & Snapshot;

function request(path: string, method: string, token?: string, data?: unknown) {
  return fetch(`/api/${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });
}

async function snapshot(response: Response): Promise<Snapshot> {
  if (!response.ok && response.status !== 409) throw new Error("Waitlist unavailable");
  const { version, parties } = await response.json();
  if (!Number.isSafeInteger(version) || version < 0 || !validParties(parties))
    throw new Error("Invalid waitlist");
  return { version, parties };
}

function SignIn({ busy, error, submit }: { busy: boolean; error?: string; submit(code: string): void }) {
  const field = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  useEffect(() => {
    if (!busy) {
      field.current?.focus();
      field.current?.select();
    }
  }, [busy]);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy && code) submit(code);
      }}
    >
      <Stack>
        <strong>Rezly</strong>
        <Heading level={1} size="title">
          Shared waitlist
        </Heading>
        <Text tone="secondary">
          Sign in with a host code to manage parties or a viewer code to follow the list.
        </Text>
        <Field label="Access code">
          <TextInput
            ref={field}
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            value={code}
            readOnly={busy}
            onValueChange={setCode}
          />
        </Field>
        <Notice role="alert" tone="error" message={error} />
        <Button loading={busy} disabled={!code} type="submit">
          Sign in
        </Button>
      </Stack>
    </form>
  );
}

// Keep the session and unconfirmed draft in memory. Never fall back to local guest data.
export function SharedWaitlist({ children }: { children(model: WaitlistModel): ReactNode }) {
  const [view, setView] = useState<View>();
  const [error, setError] = useState<string>();
  const [authenticating, setAuthenticating] = useState(false);
  const [pending, setPending] = useState<WaitlistModel["pending"]>();
  const [draft, setDraft] = useState<Party>();

  async function signIn(code: string) {
    setAuthenticating(true);
    setError(undefined);
    try {
      const response = await request("session", "POST", undefined, { code });
      if (response.status === 401) {
        setError("Check the access code and try again.");
        return;
      }
      if (!response.ok) throw new Error("Sign in unavailable");
      const { token, role }: Session = await response.json();
      if (!token || (role !== "host" && role !== "viewer")) throw new Error("Invalid session");
      const latest = await snapshot(await request("waitlist", "GET", token));
      if (role === "viewer") setDraft(undefined);
      else if (draft && latest.parties.some((party) => party.id === draft.id)) {
        setDraft(undefined);
        setError("The party is already on the list. Check its current status.");
      }
      setView({ token, role, ...latest });
    } catch {
      setError("Could not open the shared list. Check your connection and try again.");
    } finally {
      setAuthenticating(false);
    }
  }

  if (!view) return <SignIn busy={authenticating} error={error} submit={signIn} />;

  async function signOut() {
    if (pending || !view) return;
    setView(undefined);
    setAuthenticating(true);
    setError(undefined);
    setDraft(undefined);
    try {
      const result = await request("session", "DELETE", view.token);
      if (!result.ok && result.status !== 401) throw new Error("Sign out failed");
    } catch {
      setError("Signed out here. The service could not confirm sign out.");
    } finally {
      setAuthenticating(false);
    }
  }

  async function sync(change?: Change) {
    if (!view || pending || (change && view.role !== "host")) return null;
    setError(undefined);
    setPending(change ?? { action: "refresh" });
    const party = change?.action === "add" ? change.party : undefined;
    try {
      // A draft keeps its UUID on retry even across reauthentication.
      const payload = change && {
        ...change,
        version: view.version,
        requestId: party?.id ?? crypto.randomUUID(),
      };
      const response = await request("waitlist", change ? "POST" : "GET", view.token, payload);
      if (response.status === 401 || response.status === 403) {
        setDraft(party);
        setView(undefined);
        setError("Access ended. Sign in again to continue.");
        return null;
      }
      const latest = await snapshot(response);
      setView({ ...view, ...latest });
      setDraft(undefined);
      if (response.status === 409) {
        setError(
          party
            ? "The waitlist changed. Check your details and join again."
            : "The waitlist changed. Review the latest list before trying again.",
        );
        return null;
      }
      return latest.parties;
    } catch {
      setDraft(party);
      setError(
        party
          ? "Could not confirm this party. Retry to check without adding twice."
          : "Could not confirm the latest list. Check your connection and refresh.",
      );
      return null;
    } finally {
      setPending(undefined);
    }
  }

  return children({
    pending,
    error,
    parties: view.parties,
    save: sync,
    refresh: async () => (await sync()) !== null,
    access: {
      role: view.role,
      signOut,
      draft,
      cancelDraft: () => {
        setDraft(undefined);
        setError(draft ? "Refresh to check whether the last party joined." : undefined);
      },
    },
  });
}
