import { useDemo, sandboxStore } from "../components/demo";
import { createDemoStore, useDemoState } from "../components/demo-storage";
import { type Invoice, invoices, today } from "./data";

export type Records = {
  created: Invoice[];
  settled: string[];
  undoId?: string;
};

const initial: Records = { created: [], settled: [] };

// The original demo stored an array of newly created invoices. Continue reading that shape.
export function readRecords(raw: unknown): Records {
  const data = (Array.isArray(raw) ? { created: raw } : raw) as Records | null;
  if (!data || !Array.isArray(data.created)) return initial;
  const ids = new Set(invoices.map((i) => i.id));
  const created: Invoice[] = [];
  for (const row of data.created) {
    if (
      !row ||
      typeof row.customer !== "string" ||
      !row.customer.trim() ||
      row.customer.length > 100 ||
      typeof row.id !== "string" ||
      !/^INV-\d{4,10}$/.test(row.id) ||
      ids.has(row.id) ||
      !Number.isSafeInteger(row.amount) ||
      row.amount <= 0 ||
      row.amount > 9_999_999_999 ||
      row.issued !== today ||
      typeof row.due !== "string" ||
      row.due < today ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.due) ||
      !Number.isFinite(Date.parse(row.due)) ||
      new Date(row.due).toISOString().slice(0, 10) !== row.due
    )
      continue;
    const { id, customer, amount, issued, due } = row;
    ids.add(id);
    created.push({ id, customer: customer.trim(), amount, issued, due });
  }
  const unpaid = new Set([...invoices, ...created].filter((i) => !i.paid).map((i) => i.id));
  const settled = Array.isArray(data.settled)
    ? [...new Set(data.settled.filter((id) => unpaid.has(id)))]
    : [];
  const undoId = data.undoId === settled[0] ? data.undoId : undefined;
  return { created, settled, undoId };
}

const recordsStore = createDemoStore("sessionStorage", "tact-ledger-created-v1", initial, readRecords);

const sandbox = sandboxStore("ledger", "ledger.records", initial, readRecords);
export function ledgerRows({ created, settled }: Records, empty = false): Invoice[] {
  // Ties on the demo day are shown in reverse payment order, independent of issue date.
  const payments = new Map(settled.map((id, index) => [id, settled.length - index]));
  return [...created, ...(empty ? [] : invoices)].map((row) =>
    payments.has(row.id) ? { ...row, paid: today, paymentOrder: payments.get(row.id) } : row,
  );
}

export function useRecords() {
  return useDemoState(useDemo("ledger").sandbox ? sandbox : recordsStore);
}

export function updateRecords(sandboxed: boolean, change: (records: Records) => Records) {
  const store = sandboxed ? sandbox : recordsStore;
  store.write(change(store.snapshot()));
}
