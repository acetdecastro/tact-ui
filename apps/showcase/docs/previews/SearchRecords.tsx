"use client";
import { useRef, useState } from "react";
import {
  Button,
  EmptyState,
  FilterBar,
  FilterChip,
  Inline,
  ListRow,
  MultiSelect,
  SearchIcon,
  Stack,
  Status,
  Text,
  TextInput,
} from "@tact-ui/react";

type Invoice = { id: string; customer: string; status: string };

export function SearchRecords({ invoices }: { invoices: Invoice[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const statuses = [...new Set(invoices.map((invoice) => invoice.status))];
  const term = query.trim().toLowerCase();
  const matches = invoices.filter(
    ({ id, customer, status }) =>
      (!selected.length || selected.includes(status)) &&
      `${customer} ${id}`.toLowerCase().includes(term),
  );

  function clear() {
    setQuery("");
    setSelected([]);
    input.current?.focus();
  }

  if (!invoices.length)
    return <EmptyState title="No invoices yet" description="New invoices will appear here." />;
  return (
    <Stack style={{ width: "min(100%, 32rem)" }}>
      <TextInput
        type="search"
        aria-label="Search invoices"
        placeholder="Customer or number"
        leading={<SearchIcon size={16} />}
        clearable
        clearLabel="Clear search"
        ref={input}
        value={query}
        onValueChange={setQuery}
      />
      <Inline style={{ justifyContent: "space-between" }}>
        <MultiSelect
          label="Status"
          value={selected}
          onValueChange={setSelected}
          options={statuses.map((value) => ({ value, label: value }))}
        />
        <Text role="status" size="label" tone="secondary">
          {matches.length} of {invoices.length} invoices
        </Text>
      </Inline>
      {selected.length > 0 && (
        <FilterBar onClear={clear}>
          {selected.map((status) => (
            <FilterChip
              key={status}
              label={status}
              onRemove={() => {
                setSelected(selected.filter((value) => status !== value));
                input.current?.focus();
              }}
            />
          ))}
        </FilterBar>
      )}
      {matches.length ? (
        <Stack gap="none">
          {matches.map(({ id, customer, status }) => (
            <ListRow
              key={id}
              title={customer}
              description={id}
              trailing={<Status tone={status === "Paid" ? "success" : "warning"}>{status}</Status>}
            />
          ))}
        </Stack>
      ) : (
        <EmptyState state="filtered" title="No matching invoices">
          <Button variant="secondary" onClick={clear}>
            Reset search
          </Button>
        </EmptyState>
      )}
    </Stack>
  );
}

export default function SearchExample() {
  return (
    <SearchRecords
      invoices={[
        { id: "INV-104", customer: "Forma Studio", status: "Paid" },
        { id: "INV-103", customer: "Field Press", status: "Overdue" },
        { id: "INV-102", customer: "Forma Studio", status: "Overdue" },
        { id: "INV-101", customer: "Northwind", status: "Paid" },
      ]}
    />
  );
}
