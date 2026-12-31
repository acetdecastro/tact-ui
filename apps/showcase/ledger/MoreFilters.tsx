import { Button, DateRangePicker, Dialog, InputGroup, MultiSelect } from "@tact-ui/react";
import { useMemo, useState } from "react";
import { today, type Filters, type Invoice } from "./data";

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
  const [range, setRange] = useState({ start: "", end: "" });
  const [customers, setCustomers] = useState<string[]>([]);
  const options = useMemo(
    () =>
      Array.from(new Set(rows.map((row) => row.customer)))
        .sort()
        .map((label) => ({ label, value: label })),
    [rows],
  );
  const count = (filters.customers?.length ?? 0) + Number(Boolean(filters.start || filters.end));
  return (
    <Dialog
      title="Invoice filters"
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setRange({ start: filters.start ?? "", end: filters.end ?? "" });
          setCustomers(filters.customers ?? []);
        }
        setOpen(next);
      }}
      trigger={
        <Button size="sm" variant="secondary">
          Filters{count ? ` (${count})` : ""}
        </Button>
      }
      description="A custom range replaces the month filter. Paid invoices use the payment date. Other invoices use the issue date."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              setRange({ start: "", end: "" });
              setCustomers([]);
            }}
          >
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
          if (range.end && range.start > range.end) return;
          update({ ...range, customers, ...(range.start || range.end ? { month: "" } : {}) });
          setOpen(false);
        }}
      >
        <InputGroup label="Customers and dates">
          <MultiSelect
            label="Customers"
            options={options}
            value={customers}
            onValueChange={setCustomers}
          />
          <DateRangePicker
            presets={[
              { label: "Today", days: 0 },
              { label: "Yesterday", days: -1 },
              { label: "7 days ago", days: -7 },
            ]}
            label={filters.status === "Paid" ? "Payment dates" : "Issue dates"}
            value={range}
            onValueChange={setRange}
            today={today}
          />
        </InputGroup>
      </form>
    </Dialog>
  );
}
