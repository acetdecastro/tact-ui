import { useEffect, useState } from "react";

export type Party = { id: string; name: string; size: number; seated: boolean };
const key = "rezly.waitlist.v1";
type Queue = { parties: Party[]; error?: string };

function read(): Queue {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return { parties: [] };
    const parties: unknown = JSON.parse(saved);
    if (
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
    )
      return { parties };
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

  function save(change: (parties: Party[]) => Party[]) {
    const current = read();
    if (current.error) {
      setState(current);
      return false;
    }
    const parties = change(current.parties);
    try {
      localStorage.setItem(key, JSON.stringify(parties));
      setState({ parties });
      return true;
    } catch {
      setState({ ...current, error: "Can't save. Free up browser storage and try again." });
      return false;
    }
  }
  return { ...state, save, refresh };
}
