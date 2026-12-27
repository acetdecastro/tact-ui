import { useState } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  Button,
  CalendarIcon,
  DownloadIcon,
  EmptyState,
  IconButton,
  LayeredInvoiceIcon,
  Menu,
  MoreHorizontalIcon,
  Pagination,
  SearchIcon,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TextInput,
  Tooltip,
} from "@tact-ui/react";
import { Customer, InvoiceStatus } from "./components";
import {
  type Filters,
  type Invoice,
  type SortField,
  defaults,
  displayDate,
  filterRows,
  invoiceCsv,
  monthOptions,
  pesos,
  statuses,
} from "./data";

const perPage = 6;
const dates = [{ value: "", label: "All dates" }, ...monthOptions];
const statusOptions = [
  { value: "", label: "All statuses" },
  ...statuses.map((label) => ({ label, value: label })),
];

function download(rows: Invoice[]) {
  const url = URL.createObjectURL(new Blob([invoiceCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = rows.length === 1 ? `${rows[0].id}.csv` : "invoices.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function InvoiceList({
  rows,
  paidIn,
  show,
}: {
  rows: Invoice[];
  paidIn?: string;
  show: (row: Invoice) => void;
}) {
  const [filters, setFilters] = useState<Filters>(
    paidIn ? { ...defaults, status: "Paid", month: paidIn } : defaults,
  );
  const [page, setPage] = useState(1);
  const filtered = filterRows(rows, filters);
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  function update(changes: Partial<Filters>) {
    setFilters({ ...filters, ...changes });
    setPage(1);
  }
  function sort(field: SortField) {
    update({ field, ascending: filters.field === field ? !filters.ascending : true });
  }
  function column(field: SortField, name: string) {
    const current = filters.field === field;
    return (
      <TableHead aria-sort={current ? (filters.ascending ? "ascending" : "descending") : undefined}>
        <span>{name}</span>
        <button type="button" onClick={() => sort(field)}>
          {name}
          {current && (filters.ascending ? <ArrowUpIcon size={16} /> : <ArrowDownIcon size={16} />)}
        </button>
      </TableHead>
    );
  }
  return (
    <>
      <div className="ledger-tools">
        <div>
          <SearchIcon />
          <TextInput
            aria-label="Search invoices"
            type="search"
            placeholder="Search invoices"
            value={filters.search}
            onValueChange={(search) => update({ search })}
          />
        </div>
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
          onValueChange={(month) => update({ month })}
        />
        <Tooltip content="Export filtered invoices as CSV">
          <IconButton
            aria-label="Export invoices"
            variant="secondary"
            disabled={!filtered.length}
            onClick={() => download(filtered)}
          >
            <DownloadIcon />
          </IconButton>
        </Tooltip>
      </div>
      {filtered.length ? (
        <>
          <div className="ledger-mobile-sort">
            <span>Sort by</span>
            {(
              [
                ["issued", "Issued"],
                ["due", "Due date"],
                ["amount", "Amount"],
              ] as const
            ).map(([field, label]) => (
              <button
                type="button"
                key={field}
                onClick={() => sort(field)}
                aria-pressed={filters.field === field}
              >
                {label}
                {filters.field === field &&
                  (filters.ascending ? (
                    <ArrowUpIcon size={16} title="Ascending" />
                  ) : (
                    <ArrowDownIcon size={16} title="Descending" />
                  ))}
              </button>
            ))}
          </div>
          <Table className="ledger-table" aria-label="Invoices">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Customer</TableHead>
                {column("issued", "Issued")}
                {column("due", "Due date")}
                <TableHead>Status</TableHead>
                {column("amount", "Amount")}
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>
                    <button type="button" onClick={() => show(i)}>
                      {i.id}
                    </button>
                  </TableCell>
                  <TableCell>
                    <Customer name={i.customer} />
                  </TableCell>
                  <TableCell>
                    <span aria-hidden="true">Issued </span>
                    {displayDate(i.issued)}
                  </TableCell>
                  <TableCell>
                    <span aria-hidden="true">Due </span>
                    {displayDate(i.due)}
                  </TableCell>
                  <TableCell>
                    <InvoiceStatus invoice={i} />
                  </TableCell>
                  <TableCell>{pesos(i.amount)}</TableCell>
                  <TableCell>
                    <Menu
                      trigger={
                        <IconButton aria-label={`Actions for ${i.id}`}>
                          <MoreHorizontalIcon size={16} />
                        </IconButton>
                      }
                      items={[
                        { label: "View details", onClick: () => show(i) },
                        { label: "Download CSV", onClick: () => download([i]) },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination
            page={page}
            pageSize={perPage}
            onPageChange={setPage}
            total={filtered.length}
            noun={filtered.length === 1 ? "invoice" : "invoices"}
          />
        </>
      ) : (
        <EmptyState
          icon={<LayeredInvoiceIcon size={64} />}
          title={rows.length ? "No matching invoices" : "No invoices yet"}
          description={
            rows.length
              ? "Try another customer, invoice number or date."
              : "Create an invoice to get started."
          }
          role="status"
        >
          {rows.length > 0 && (
            <Button variant="secondary" onClick={() => update(defaults)}>
              Reset filters
            </Button>
          )}
        </EmptyState>
      )}
    </>
  );
}
