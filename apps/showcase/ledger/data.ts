// The demo uses Philippine calendar dates and integer centavos throughout.
export const today = "2027-01-30";
export const currentMonth = today.slice(0, 7);

export type Invoice = {
  id: string;
  customer: string;
  amount: number;
  issued: string;
  due: string;
  paid?: string;
  paymentOrder?: number;
};

const currency = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
export const pesos = (amount: number) => currency.format(amount / 100);

export function parseAmount(value: string) {
  const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const amount = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return amount > 0 ? amount : null;
}

const dateFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
const dateFormats = {
  day: dateFormat({ month: "short", day: "numeric" }),
  full: dateFormat({ month: "short", day: "numeric", year: "numeric" }),
  month: dateFormat({ month: "long", year: "numeric" }),
  short: dateFormat({ month: "short" }),
};

export function displayDate(date: string, format: keyof typeof dateFormats = "full") {
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? value.toString() : dateFormats[format].format(value);
}

function lastSixMonths(month: string) {
  const [year, number] = month.split("-").map(Number);
  return Array.from({ length: 6 }, (_, i) =>
    new Date(Date.UTC(year, number - 1 - i, 1)).toISOString().slice(0, 7),
  );
}
export const months = lastSixMonths(currentMonth);
export const monthOptions = months.map((value) => ({ value, label: displayDate(value, "month") }));

// Paid samples settle on issue. Keep unpaid balances separate from their due dates.
function sample(
  number: number,
  customer: string,
  amount: number,
  issued: string,
  due: string,
  settled = true,
): Invoice {
  return { id: `INV-${number}`, customer, amount, issued, due, paid: settled ? issued : undefined };
}
export const invoices = [
  sample(1048, "Forma Studio", 4_800_000, "2027-01-28", "2027-01-31"),
  sample(1047, "Isla Coffee", 1_850_000, "2027-01-26", "2027-01-30", false),
  sample(1046, "Makati Press", 1_200_000, "2027-01-24", "2027-01-29", false),
  sample(1045, "Northline", 3_600_000, "2027-01-20", "2027-01-27"),
  sample(1044, "Sinta Design", 2_250_000, "2027-01-18", "2027-02-02", false),
  sample(1043, "Palm Supply", 1_400_000, "2027-01-15", "2027-01-22"),
  sample(1042, "Laguna Works", 650_000, "2027-01-14", "2027-02-03", false),
  sample(1041, "Sinta Design", 480_000, "2027-01-13", "2027-01-27"),
  sample(1040, "Northline", 550_000, "2027-01-12", "2027-01-19"),
  sample(1039, "Apricot Books", 720_000, "2027-01-11", "2027-02-05", false),
  sample(1038, "Sinta Design", 220_000, "2027-01-10", "2027-01-17"),
  sample(1037, "Palm Supply", 180_000, "2027-01-09", "2027-01-16"),
  sample(1036, "Cebu Paper Co.", 1_050_000, "2027-01-08", "2027-02-07", false),
  sample(1035, "Isla Coffee", 320_000, "2027-01-07", "2027-01-14"),
  sample(1034, "Forma Studio", 160_000, "2027-01-06", "2027-01-20"),
  sample(1033, "Bayside", 430_000, "2027-01-05", "2027-01-12"),
  sample(1032, "Palm Supply", 730_000, "2027-01-04", "2027-02-03", false),
  sample(1031, "Cebu Paper Co.", 150_000, "2027-01-03", "2027-01-21"),
  sample(1030, "Apricot Books", 310_000, "2027-01-02", "2027-01-18"),
  sample(1029, "Makati Press", 10_700_000, "2026-12-16", "2026-12-31"),
  sample(1028, "Forma Studio", 9_250_000, "2026-11-13", "2026-11-20"),
  sample(1027, "Laguna Works", 7_650_000, "2026-10-09", "2026-10-23"),
  sample(1026, "Isla Coffee", 6_950_000, "2026-09-11", "2026-09-25"),
  sample(1025, "Northline", 5_600_000, "2026-08-22", "2026-08-29"),
];

export const statuses = ["Paid", "Pending", "Overdue"] as const;
export function statusOf(invoice: Invoice) {
  if (invoice.paid) return "Paid";
  return invoice.due < today ? "Overdue" : "Pending";
}

export function total(rows: Invoice[]) {
  return rows.reduce((sum, invoice) => sum + invoice.amount, 0);
}

export function customerTotals(rows: Invoice[]) {
  const amounts = new Map<string, number>();
  for (const { customer, amount } of rows) {
    amounts.set(customer, (amounts.get(customer) ?? 0) + amount);
  }
  return Array.from(amounts).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

export type MonthlySummary = ReturnType<typeof summary>;

export function summary(rows: Invoice[], month: string) {
  const issued: Invoice[] = [];
  const payments: Invoice[] = [];
  const counts = { Paid: 0, Pending: 0, Overdue: 0 };
  let paid = 0;
  let outstanding = 0;
  let overdue = 0;
  for (const row of rows) {
    // Receipts follow the payment date, while balances and status follow the issue date.
    if (row.paid?.startsWith(month)) {
      payments.push(row);
      paid += row.amount;
    }
    if (!row.issued.startsWith(month)) continue;
    issued.push(row);
    const status = statusOf(row);
    counts[status]++;
    if (status !== "Paid") outstanding += row.amount;
    if (status === "Overdue") overdue += row.amount;
  }
  payments.sort(
    (a, b) =>
      (b.paid ?? "").localeCompare(a.paid ?? "") || (b.paymentOrder ?? 0) - (a.paymentOrder ?? 0),
  );
  return { payments, issued, paid, outstanding, overdue, counts };
}

export function series(rows: Invoice[], month: string) {
  const points = lastSixMonths(month)
    .reverse()
    .map((month) => ({ month, amount: 0 }));
  const byMonth = new Map(points.map((point) => [point.month, point]));
  for (const { paid, amount } of rows) {
    if (!paid) continue;
    const point = byMonth.get(paid.slice(0, 7));
    if (point) point.amount += amount;
  }
  return points;
}

export type SortField = "amount" | "issued" | "due";
export type Filters = {
  start?: string;
  end?: string;
  customers?: string[];
  search: string;
  status: string;
  month: string;
  field: SortField;
  ascending: boolean;
};
export const defaults: Filters = {
  search: "",
  status: "",
  month: "",
  field: "issued",
  ascending: false,
};

export function filterRows(rows: Invoice[], filters: Filters) {
  const query = filters.search.toLowerCase().trim();
  const customers = filters.customers?.length ? new Set(filters.customers) : undefined;
  return rows
    .filter(
      (i) =>
        (!filters.status || statusOf(i) === filters.status) &&
        (!customers || customers.has(i.customer)) &&
        (!filters.start || (filters.status === "Paid" ? (i.paid ?? "") : i.issued) >= filters.start) &&
        (!filters.end || (filters.status === "Paid" ? (i.paid ?? "") : i.issued) <= filters.end) &&
        // Dashboard payment drilldowns follow the date the payment arrived.
        (filters.status === "Paid" ? i.paid : i.issued)?.startsWith(filters.month) &&
        (!query || `${i.id} ${i.customer}`.toLowerCase().includes(query)),
    )
    .sort((a, b) => {
      const field = filters.field;
      const order = field === "amount" ? a.amount - b.amount : a[field].localeCompare(b[field]);
      return filters.ascending ? order : -order;
    });
}

export function invoiceCsv(rows: Invoice[]) {
  const values = rows.map((i) => {
    // Treat customer names as plain text in spreadsheet readers.
    const name = i.customer.replace(/^(?=[=+@-])/, "'").replaceAll('"', '""');
    return [
      i.id,
      `"${name}"`,
      i.issued,
      i.due,
      statusOf(i),
      (i.amount / 100).toFixed(2),
      i.paid ?? "",
    ].join(",");
  });
  return ["Invoice,Customer,Issued,Due date,Status,Amount (PHP),Paid on", ...values].join("\r\n");
}
