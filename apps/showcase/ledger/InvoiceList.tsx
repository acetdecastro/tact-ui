import { useSearchShortcut } from "../components/useSearchShortcut";
import { useState } from "react";
import {
  ActionBar,
  ArrowDownIcon,
  ArrowUpIcon,
  Button,
  CalendarIcon,
  ContextMenu,
  type MenuItem,
  CheckIcon,
  EyeIcon,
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
  TableSortHead,
  TextInput,
  Tooltip,
} from "@tact-ui/react";
import { ColumnPicker, useSelection } from "../components/Selection";
import { MoreFilters } from "./MoreFilters";
import { SavedViews } from "../components/SavedViews";
import { Customer, InvoiceStatus } from "./components";
import {
  type Filters,
  type Invoice,
  type SortField,
  currentMonth,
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
  onMarkPaid,
  onMonthChange,
}: {
  rows: Invoice[];
  paidIn?: string;
  show: (row: Invoice) => void;
  onMarkPaid: (row: Invoice) => void;
  onMonthChange: (month: string) => void;
}) {
  const searchInput = useSearchShortcut();
  const [filters, setFilters] = useState<Filters>(
    paidIn ? { ...defaults, status: "Paid", month: paidIn } : defaults,
  );
  const [requestedPage, setPage] = useState(1);
  const filtered = filterRows(rows, filters);
  // Keep the requested page so Undo can return to a restored last row.
  const page = Math.min(requestedPage, Math.max(1, Math.ceil(filtered.length / perPage)));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  const selection = useSelection(
    visible.map((i) => i.id),
    "invoices",
  );
  const [hidden, setHidden] = useState<string[]>([]);
  function update(changes: Partial<Filters>) {
    if (changes.month !== undefined) onMonthChange(changes.month || currentMonth);
    setFilters({ ...filters, ...changes });
    setPage(1);
  }
  function sort(field: SortField) {
    update({ field, ascending: filters.field === field ? !filters.ascending : true });
  }
  function column(field: SortField, name: string) {
    const current = filters.field === field;
    return (
      <TableSortHead
        hidden={hidden.includes(name)}
        direction={current ? (filters.ascending ? "ascending" : "descending") : undefined}
        onSort={() => sort(field)}
      >
        {name}
      </TableSortHead>
    );
  }
  function commands(i: Invoice): MenuItem[] {
    return [
      { label: "View details", icon: <EyeIcon size={16} />, onClick: () => show(i) },
      ...(!i.paid
        ? [
            {
              label: "Mark as paid",
              icon: <CheckIcon size={16} />,
              onClick: () => onMarkPaid(i),
            },
          ]
        : []),
      { type: "separator" },
      {
        label: "Download CSV",
        icon: <DownloadIcon size={16} />,
        onClick: () => download([i]),
      },
    ];
  }
  return (
    <>
      <div className="ledger-tools">
        <div className="ledger-search">
          <TextInput
            leading={<SearchIcon />}
            clearable
            clearLabel="Clear search"
            ref={searchInput}
            aria-keyshortcuts="Control+/ Meta+/"
            title="Search (Command / or Ctrl /)"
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
          onValueChange={(month) => update({ month, start: "", end: "" })}
        />
        <Tooltip content="Export filtered invoices as CSV">
          <IconButton
            data-kubai-trigger
            aria-label="Export invoices"
            variant="secondary"
            disabled={!filtered.length}
            onClick={() => download(filtered)}
          >
            <DownloadIcon motion={filtered.length > 0} />
          </IconButton>
        </Tooltip>
      </div>
      {filters.status === "Paid" && filters.month && (
        <p className="ledger-period">Payments received in {displayDate(filters.month, "month")}</p>
      )}
      {(filters.start || filters.end) && (
        <p className="ledger-period">
          {filters.status === "Paid" ? "Paid" : "Issued"}{" "}
          {filters.start && `from ${displayDate(filters.start)}`}{" "}
          {filters.end && `through ${displayDate(filters.end)}`}
        </p>
      )}
      <div className="ledger-results">
        <span aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "invoice" : "invoices"}
        </span>
        <div className="selection-tools">
          {!selection.mode && (
            <>
              <MoreFilters filters={filters} rows={rows} update={update} />
              <SavedViews
                scope="invoices"
                current={{
                  search: filters.search,
                  order: filters.field,
                  hidden,
                  customers: filters.customers ?? [],
                  filters: {
                    month: filters.month,
                    status: filters.status,
                    start: filters.start ?? "",
                    end: filters.end ?? "",
                    direction: filters.ascending ? "asc" : "desc",
                  },
                }}
                restore={(view) => {
                  const { month, status, start, end, direction } = view.filters;
                  update({
                    month: month ?? "",
                    status: status ?? "",
                    start,
                    end,
                    ascending: direction === "asc",
                    field: view.order === "due" || view.order === "amount" ? view.order : "issued",
                    customers: view.customers,
                    search: view.search,
                  });
                  setHidden(view.hidden);
                }}
              />
            </>
          )}
          {Boolean(
            filters.search ||
              filters.status ||
              filters.month ||
              filters.start ||
              filters.end ||
              filters.customers?.length,
          ) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                update({ search: "", status: "", month: "", start: "", end: "", customers: [] });
                searchInput.current?.focus();
              }}
            >
              Reset filters
            </Button>
          )}
          {filtered.length > 0 && (
            <>
              {!selection.mode && (
                <ColumnPicker
                  columns={["Issued", "Due date"]}
                  hidden={hidden}
                  onChange={(next) => {
                    setHidden(next);
                    if (
                      (filters.field === "issued" && next.includes("Issued")) ||
                      (filters.field === "due" && next.includes("Due date"))
                    )
                      sort("amount");
                  }}
                />
              )}
              {selection.controls}
            </>
          )}
        </div>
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
            )
              .filter(([, label]) => !hidden.includes(label))
              .map(([field, label]) => (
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
                  <span className="sr-only">{selection.mode ? "Select" : "Actions"}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((i) => (
                <TableRow key={i.id} data-selected={selection.selected.has(i.id)}>
                  <TableCell>
                    <ContextMenu
                      items={commands(i)}
                      trigger={
                        <button type="button" onClick={() => show(i)}>
                          {i.id}
                        </button>
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Customer name={i.customer} />
                  </TableCell>
                  <TableCell hidden={hidden.includes("Issued")}>
                    <span aria-hidden="true">Issued </span>
                    {displayDate(i.issued)}
                  </TableCell>
                  <TableCell hidden={hidden.includes("Due date")}>
                    <span aria-hidden="true">Due </span>
                    {displayDate(i.due)}
                  </TableCell>
                  <TableCell>
                    <InvoiceStatus invoice={i} />
                  </TableCell>
                  <TableCell>{pesos(i.amount)}</TableCell>
                  <TableCell>
                    {selection.mode ? (
                      selection.checkbox(i.id, i.id)
                    ) : (
                      <Menu
                        trigger={
                          <IconButton id={`ledger-actions-${i.id}`} aria-label={`Actions for ${i.id}`}>
                            <MoreHorizontalIcon size={16} />
                          </IconButton>
                        }
                        items={commands(i)}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ActionBar count={selection.selected.size} onClear={selection.clear}>
            <Button
              size="sm"
              data-kubai-trigger
              aria-label="Export selected"
              onClick={() => {
                download(visible.filter((i) => selection.selected.has(i.id)));
                selection.clear();
              }}
            >
              <DownloadIcon motion size={16} /> Export
            </Button>
          </ActionBar>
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
        />
      )}
    </>
  );
}
