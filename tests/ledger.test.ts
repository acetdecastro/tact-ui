import { expect, test } from "vitest";
import {
  currentMonth,
  defaults,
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
