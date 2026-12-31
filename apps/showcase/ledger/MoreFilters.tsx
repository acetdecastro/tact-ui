import {
  Button,
  CalendarIcon,
  DateRangePicker,
  Dialog,
  FilterIcon,
  InputGroup,
  MultiSelect,
  Select,
} from "@tact-ui/react";
import { useMemo, useState } from "react";
import { today, type Filters, type Invoice, monthOptions, statuses, defaults } from "./data";

const dates = [{ value: "", label: "All dates" }, ...monthOptions];
const statusOptions = [
  { value: "", label: "All statuses" },
  ...statuses.map((label) => ({ label, value: label })),
];

function criteria({ status, month, start = "", end = "", customers = [] }: Filters) {
  return { status, month, start, end, customers };
}

export function QuickFilters({
  filters,
  update,
}: {
  filters: Pick<Filters, "status" | "month">;
  update: (changes: Partial<ReturnType<typeof criteria>>) => void;
}) {
  return (
    <>
      <Select
        aria-label="Status"
        placeholder="Status"
        options={statusOptions}
        value={filters.status}
        onValueChange={(status) => update({ status })}
      />
      <Select
        aria-label="Date"
        placeholder="Date"
        options={dates}
        icon={<CalendarIcon />}
        value={filters.month}
        onValueChange={(month) => update({ month, start: "", end: "" })}
      />
    </>
  );
}

export function MoreFilters({
  filters,
  rows,
  update,
}: {
  filters: Filters;
  rows: Invoice[];
  update: (next: Partial<Filters>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => criteria(filters));
  const options = useMemo(
    () =>
      Array.from(new Set(rows.map((row) => row.customer)))
        .sort()
        .map((label) => ({ label, value: label })),
    [rows],
  );
  const count =
    (filters.customers?.length ?? 0) +
    Number(Boolean(filters.start || filters.end || filters.month)) +
    Number(Boolean(filters.status));
  function edit(changes: Partial<typeof draft>) {
    setDraft((current) => ({ ...current, ...changes }));
  }
  return (
    <Dialog
      title="Invoice filters"
      className="record-sheet ledger-filter-panel"
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(criteria(filters));
        setOpen(next);
      }}
      trigger={
        <Button
          size="sm"
          variant="secondary"
          className="ledger-filters"
          aria-label={count ? `Filters (${count})` : "Filters"}
        >
          <FilterIcon size={16} />
          <span>Filters</span>
          {count ? ` (${count})` : ""}
        </Button>
      }
      description="Choose a month or a custom range. Paid invoices use the payment date. Other invoices use the issue date."
      footer={
        <>
          <Button variant="ghost" onClick={() => setDraft(criteria(defaults))}>
            Clear
          </Button>
          <Button type="submit" form="invoice-range">
            Apply filters
          </Button>
        </>
      }
    >
      <form
        id="invoice-range"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.end && draft.start > draft.end) return;
          update(draft);
          setOpen(false);
        }}
      >
        <InputGroup label="Status, month and customers">
          <QuickFilters filters={draft} update={edit} />
          <MultiSelect
            label="Customers"
            options={options}
            value={draft.customers}
            onValueChange={(customers) => edit({ customers })}
          />
          <DateRangePicker
            presets={[
              { label: "Today", days: 0 },
              { label: "Yesterday", days: -1 },
              { label: "7 days ago", days: -7 },
            ]}
            label={draft.status === "Paid" ? "Payment dates" : "Issue dates"}
            value={{ start: draft.start, end: draft.end }}
            onValueChange={(range) => edit({ ...range, month: "" })}
            today={today}
          />
        </InputGroup>
      </form>
    </Dialog>
  );
}
