import { useSave } from "../components/useSave";
import {
  Autocomplete,
  Button,
  DateField,
  Dialog,
  Field,
  Metric,
  Timeline,
  PlusIcon,
  Status,
  TextInput,
} from "@tact-ui/react";
import { useMemo, useState } from "react";
import {
  type Invoice,
  type MonthlySummary,
  currentMonth,
  displayDate,
  parseAmount,
  pesos,
  statusOf,
  today,
} from "./data";

const marks: Record<string, React.ReactNode> = {
  "Forma Studio": <path d="M1 18v-3a7 7 0 0 1 14 0v3zm18 0v-7a6 6 0 0 1 12 0v7z" />,
  "Isla Coffee": (
    <path
      d="M6 20Q-1 -2 22 2Q26 25 6 20L22 2M6 20L22 2"
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
    />
  ),
  "Makati Press": (
    <path d="M3 8L27 3M3 14L27 9M3 20L27 15" fill="none" stroke="currentColor" strokeWidth="2.2" />
  ),
  Northline: (
    <path
      d="M2 20L9 9L14 16L19 5L29 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  "Sinta Design": (
    <path
      d="M14 12C-6 12 9 -9 14 12C14 -8 35 7 14 12C34 12 19 33 14 12C14 32 -7 17 14 12Z"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
  ),
  "Palm Supply": (
    <path
      d="M15 23V6Q14 -1 9 2M15 6Q16 -1 21 2M15 11Q10 2 5 7M15 11Q20 2 25 7M15 16Q8 6 2 15M15 16Q22 6 28 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  ),
};

export function Customer({ name }: { name: string }) {
  const mark = Object.hasOwn(marks, name) && marks[name];
  return (
    <span className="ledger-customer">
      {mark ? (
        <svg viewBox="0 0 32 24" fill="currentColor" aria-hidden="true">
          {mark}
        </svg>
      ) : (
        <span aria-hidden="true">{name[0].toUpperCase()}</span>
      )}
      <span>{name}</span>
    </span>
  );
}

export function InvoiceStatus({ invoice }: { invoice: Invoice }) {
  const status = statusOf(invoice);
  return (
    <Status tone={status === "Paid" ? "success" : status === "Pending" ? "warning" : "error"}>
      {status}
    </Status>
  );
}

export function Metrics({ data, month }: { data: MonthlySummary; month: string }) {
  const { paid, outstanding, overdue } = data;
  const label = displayDate(month, "month");
  return (
    <section className="ledger-metrics" aria-label={`${label} totals`}>
      <Metric
        label={month === currentMonth ? "Paid this month" : `Paid in ${label}`}
        value={pesos(paid)}
      />
      <Metric label="Outstanding" title="Includes overdue balances" value={pesos(outstanding)} />
      <Metric label="Overdue" value={pesos(overdue)} />
    </section>
  );
}

export function NewInvoice({ rows, save }: { rows: Invoice[]; save: (row: Invoice) => void }) {
  const [open, setOpen] = useState(false);
  const attempt = useSave("ledger", () => setOpen(false));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const suggestions = useMemo(() => Array.from(new Set(rows.map((i) => i.customer))), [rows]);
  return (
    <Dialog
      title="New invoice"
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          attempt.dismiss();
          return;
        }
        if (next) setErrors({});
        setOpen(next);
      }}
      description={`Issue date · ${displayDate(today)}`}
      trigger={
        <Button data-kubai-trigger className="ledger-create">
          <PlusIcon motion />
          New invoice
        </Button>
      }
    >
      <form
        ref={attempt.bind}
        inert={attempt.pending}
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const customer = String(data.get("customer")).trim();
          const amount = parseAmount(String(data.get("amount")));
          const due = String(data.get("due"));
          const next = {
            customer: customer ? "" : "Enter a customer name.",
            amount: amount ? "" : "Enter ₱0.01 to ₱99,999,999.99 without commas.",
            due:
              due >= today && /^\d{4}-\d{2}-\d{2}$/.test(due) ? "" : "Choose January 30, 2027 or later.",
          };
          if (!amount || next.customer || next.due) {
            setErrors(next);
            return;
          }
          const id = rows.reduce((max, row) => Math.max(max, Number(row.id.slice(4))), 1048) + 1;
          attempt.submit(() => {
            save({ id: `INV-${id}`, customer, amount, issued: today, due });
            setOpen(false);
          });
        }}
      >
        <Field label="Customer" error={errors.customer}>
          <Autocomplete name="customer" items={suggestions} maxLength={100} required />
        </Field>
        <Field label="Amount (₱)" error={errors.amount}>
          <TextInput name="amount" inputMode="decimal" placeholder="0.00" required />
        </Field>
        <Field label="Due date" error={errors.due}>
          <DateField
            presets={[
              { label: "Today", days: 0 },
              { label: "Tomorrow", days: 1 },
              { label: "In a week", days: 7 },
            ]}
            name="due"
            today={today}
            min={today}
            defaultValue="2027-02-13"
            required
          />
        </Field>
        <Button loading={attempt.pending} type="submit">
          Create invoice
        </Button>
      </form>
      {attempt.feedback}
    </Dialog>
  );
}

export function InvoiceDetails({ invoice }: { invoice: Invoice }) {
  return (
    <>
      <Customer name={invoice.customer} />
      <Metric className="ledger-detail-amount" label="Invoice amount" value={pesos(invoice.amount)} />
      <dl className="ledger-detail">
        <div>
          <dt>Status</dt>
          <dd>
            <InvoiceStatus invoice={invoice} />
          </dd>
        </div>
      </dl>
      <Timeline
        aria-label="Invoice activity"
        items={[
          { id: "issued", title: "Issued", dateTime: invoice.issued, time: displayDate(invoice.issued) },
          { id: "due", title: "Due date", dateTime: invoice.due, time: displayDate(invoice.due) },
          ...(invoice.paid
            ? [{ id: "paid", title: "Paid on", dateTime: invoice.paid, time: displayDate(invoice.paid) }]
            : []),
        ].sort((a, b) => a.dateTime.localeCompare(b.dateTime))}
      />
    </>
  );
}
