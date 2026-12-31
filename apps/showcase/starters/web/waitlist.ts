import { useEffect, useState } from "react";

export type Party = { id: string; name: string; size: number; seated: boolean };
const key = "rezly.waitlist.v1";
type Queue = { parties: Party[]; error?: string };

export type Change =
  | { action: "add"; party: Party }
  | { action: "move"; id: string; seated: boolean }
  | { action: "clear" };

export interface WaitlistModel extends Queue {
  save(change: Change): Party[] | null | Promise<Party[] | null>;
  refresh(): boolean | Promise<boolean>;
  pending?: Change | { action: "refresh" };
  access?: {
    role: "host" | "viewer";
    draft?: Party;
    cancelDraft(): void;
    signOut(): void;
  };
}

export function validParties(parties: unknown): parties is Party[] {
  return (
    Array.isArray(parties) &&
    parties.every(
      (party) =>
        party &&
        typeof party.id === "string" &&
        typeof party.name === "string" &&
        party.name.trim().length > 0 &&
        party.name.length <= 80 &&
        typeof party.seated === "boolean" &&
        Number.isInteger(party.size) &&
        party.size >= 1 &&
        party.size <= 12,
    ) &&
    new Set(parties.map((party) => party.id)).size === parties.length
  );
}

function read(): Queue {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return { parties: [] };
    const parties: unknown = JSON.parse(saved);
    if (validParties(parties)) return { parties };
    throw new Error("Invalid waitlist");
  } catch {
    return { parties: [], error: "Can't read the waitlist. Check browser storage and try again." };
  }
}

// Apply each change to the most recent list, including edits made in another tab.
export function useWaitlist() {
  const [state, setState] = useState(read);
  function refresh() {
    const latest = read();
    setState(latest);
    return !latest.error;
  }
  useEffect(() => {
    const update = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setState(read());
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  function save(change: Change) {
    const current = read();
    if (current.error) {
      setState(current);
      return null;
    }
    const parties = current.parties;
    switch (change.action) {
      case "add":
        if (!parties.some((item) => item.id === change.party.id)) parties.push(change.party);
        break;
      case "move": {
        const party = parties.find((item) => item.id === change.id);
        if (!party || party.seated === change.seated) {
          setState({ ...current, error: "This party changed in another tab. Refresh the list." });
          return null;
        }
        party.seated = change.seated;
        break;
      }
      case "clear":
        current.parties = parties.filter((item) => !item.seated);
    }
    try {
      localStorage.setItem(key, JSON.stringify(current.parties));
      setState(current);
      return current.parties;
    } catch {
      setState({ ...read(), error: "Can't save. Free up browser storage and try again." });
      return null;
    }
  }
  return { ...state, save, refresh };
}
