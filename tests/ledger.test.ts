import { expect, test } from "vitest";
import { ledgerRows, readRecords } from "../apps/showcase/ledger/records";
import {
  currentMonth,
  customerTotals,
  defaults,
  displayDate,
  filterRows,
  invoiceCsv,
  invoices,
  parseAmount,
  pesos,
  series,
  statusOf,
  summary,
  today,
  total,
} from "../apps/showcase/ledger/data";

test("January balances include overdue money exactly once", () => {
  expect(new Set(invoices.map((i) => i.id)).size).toBe(24);
  expect(invoices.every((i) => Number.isSafeInteger(i.amount) && i.issued <= i.due)).toBe(true);
  const month = summary(invoices, currentMonth);
  expect(month.counts).toEqual({ Paid: 12, Pending: 6, Overdue: 1 });
  expect(month.issued).toHaveLength(19);
  expect(pesos(month.paid)).toBe("₱126,000.00");
  expect(month.outstanding).toBe(8_450_000);
  expect(month.overdue).toBe(1_200_000);
  expect(total(month.issued)).toBe(month.paid + month.outstanding);
  expect(month.payments.slice(0, 3).map((i) => i.id)).toEqual(["INV-1048", "INV-1045", "INV-1043"]);
});

test("payment history rolls across December with explicit zeros before the fixture", () => {
  expect(series(invoices, currentMonth).map((p) => p.amount)).toEqual([
    5600000, 6950000, 7650000, 9250000, 10700000, 12600000,
  ]);
  expect(series(invoices, "2026-08").map((p) => p.amount)).toEqual([0, 0, 0, 0, 0, 5600000]);
  expect(summary(invoices, "2026-12").outstanding).toBe(0);
});

test("reports read each input row once, even with a different customer on every invoice", () => {
  const rows = Array.from({ length: 500 }, (_, i) => ({
    ...invoices[0],
    id: `INV-${2000 + i}`,
    customer: `Customer ${i}`,
  }));
  let reads = 0;
  const observed = new Proxy(rows, {
    get(target, key, receiver) {
      if (typeof key === "string" && /^\d+$/.test(key)) reads++;
      return Reflect.get(target, key, receiver);
    },
  });
  expect(customerTotals(observed)).toHaveLength(rows.length);
  expect(reads).toBe(rows.length);
  reads = 0;
  expect(series(observed, currentMonth).at(-1)?.amount).toBe(total(rows));
  expect(reads).toBe(rows.length);
  reads = 0;
  expect(summary(observed, currentMonth).payments).toEqual(rows);
  expect(reads).toBe(rows.length);
});

test("customers include unpaid invoices across months and retain case-sensitive name order", () => {
  const rows = [
    { ...invoices[1], customer: "studio", amount: 102 },
    { ...invoices[0], customer: "Studio", amount: 101 },
    { ...invoices[23], customer: "studio", amount: 203 },
  ];
  expect(customerTotals(rows)).toEqual([
    ["Studio", 101],
    ["studio", 305],
  ]);
  expect(customerTotals([])).toEqual([]);
  expect(filterRows(rows, { ...defaults, customers: ["studio", "Absent"] })).toEqual([rows[0], rows[2]]);
});

test("Ledger date formats preserve UTC calendar dates and tolerate malformed saved dates", () => {
  expect(displayDate(today)).toBe("Jan 30, 2027");
  expect(displayDate(today, "day")).toBe("Jan 30");
  expect(displayDate(currentMonth, "month")).toBe("January 2027");
  expect(displayDate(currentMonth, "short")).toBe("Jan");
  expect(displayDate("invalid")).toBe("Invalid Date");
});

test("an invoice due today is pending until the next calendar day", () => {
  const pending = { ...invoices[1], due: today };
  expect(statusOf(pending)).toBe("Pending");
  expect(statusOf({ ...pending, due: "2027-01-29" })).toBe("Overdue");
  expect(statusOf({ ...pending, paid: today })).toBe("Paid");
});

test("amounts parse as exact positive centavos", () => {
  expect(parseAmount("1.01")).toBe(101);
  expect(parseAmount(" 9.1 ")).toBe(910);
  for (const bad of ["1.001", "-1", "0", "0.00", "1e5", "100000000", ""])
    expect(parseAmount(bad)).toBeNull();
});

test("invoice filters compose, preserve the input order and export the filtered scope", () => {
  const rows = filterRows(invoices, {
    ...defaults,
    month: currentMonth,
    search: "  studio",
    field: "amount",
    ascending: true,
    status: "Paid",
  });
  expect(rows.map((i) => i.id)).toEqual(["INV-1034", "INV-1048"]);
  expect(invoices[0].id).toBe("INV-1048");
  expect(invoiceCsv(rows).split("\r\n")).toHaveLength(3);
  expect(invoiceCsv([{ ...rows[0], customer: '=x,"a"' }])).toContain('"\'=x,""a"""');
  expect(filterRows(invoices, { ...defaults, search: "Inv-1046", status: "Pending" })).toEqual([]);
});

test("paid drilldowns match receipts across months while status counts track invoices issued", () => {
  const rows = [{ ...invoices[1], issued: "2026-12-31", paid: today, amount: 101 }];
  const january = summary(rows, currentMonth);
  expect(series(rows, currentMonth).slice(-2)).toEqual([
    { month: "2026-12", amount: 0 },
    { month: "2027-01", amount: 101 },
  ]);
  expect(january.issued).toHaveLength(0);
  expect(january.paid).toBe(101);
  expect(january.counts.Paid).toBe(0);
  expect(summary(rows, "2026-12").counts.Paid).toBe(1);
  expect(summary(rows, "2026-12").paid).toBe(0);
  expect(filterRows(rows, { ...defaults, status: "Paid", month: currentMonth })).toEqual(rows);
  expect(filterRows(rows, { ...defaults, month: currentMonth })).toHaveLength(0);
  expect(invoiceCsv(rows)).toContain("Paid,1.01,2027-01-30");
});

test("older sessions migrate without duplicate invoices or untrusted payment states", () => {
  const created = { ...invoices[1], issued: today, id: "INV-1049", amount: 101 };
  const legacy = [
    created,
    created,
    null,
    { ...created, id: "INV-1050", amount: 1.2 },
    { ...created, id: "INV-1051", due: "2027-02-31" },
  ];
  expect(readRecords(legacy)).toEqual({ created: [created], settled: [] });
  const records = readRecords({
    created: legacy,
    settled: ["INV-1046", "INV-1049", "INV-1049", "INV-1048", "INV-1050"],
    undoId: "INV-1049",
  });
  expect(records.settled).toEqual(["INV-1046", "INV-1049"]);
  expect(records.undoId).toBeUndefined();
  const rows = ledgerRows(records);
  const month = summary(rows, currentMonth);
  expect(month.payments.slice(0, 2).map((row) => row.id)).toEqual(records.settled);
  expect(month.paid).toBe(13_800_101);
  expect(month.overdue).toBe(0);
  expect(month.outstanding).toBe(7_250_000);
  expect(invoices[2].paid).toBeUndefined();
});
