import { useSearchShortcut } from "../components/useSearchShortcut";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ActionBar,
  ArrowDownIcon,
  ArrowUpIcon,
  Button,
  Collapsible,
  CollapsibleIndicator,
  ContextMenu,
  type MenuItem,
  CheckIcon,
  EyeIcon,
  DownloadIcon,
  FilterBar,
  FilterChip,
  EmptyState,
  IconButton,
  LayeredInvoiceIcon,
  Menu,
  MoreHorizontalIcon,
  Pagination,
  SearchIcon,
  DataTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  DataTableRow,
  TableSortHead,
  TextInput,
  Tooltip,
} from "@tact-ui/react";
import { useColumnWidths, useSelection } from "../components/Selection";
import { MoreFilters, QuickFilters } from "./MoreFilters";
import { useNarrowLayout } from "../components/ResponsivePanel";
import { RecordTools } from "../components/RecordTools";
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
  pesos,
} from "./data";

const perPage = 6;

function download(rows: Invoice[]) {
  const url = URL.createObjectURL(new Blob([invoiceCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = rows.length === 1 ? `${rows[0].id}.csv` : "invoices.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const columnDefaults = {
  Invoice: 14,
  Customer: 21,
  Issued: 15,
  "Due date": 15,
  Status: 13,
  Amount: 15,
  Actions: 7,
};
export function InvoiceList({
  rows,
  paidIn,
  show,
  pending,
  blocked,
  onMarkPaid,
  onMonthChange,
}: {
  rows: Invoice[];
  paidIn?: string;
  show: (row: Invoice) => void;
  pending: string[];
  blocked: string[];
  onMarkPaid: (row: Invoice) => void;
  onMonthChange: (month: string) => void;
}) {
  // The server renders the invoice list before export and detail handlers are attached.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const searchInput = useSearchShortcut();
  const narrow = useNarrowLayout();
  const focusedLayout = useRef<{ narrow: boolean } | null>(null);
  const trackTools = {
    onFocusCapture: () => {
      focusedLayout.current = { narrow };
    },
    onBlurCapture: () => {
      focusedLayout.current = null;
    },
  };
  // Rotation can replace a dropdown, a chip or the filter disclosure. Keep
  // keyboard focus on the search field when its previous target unmounts.
  useLayoutEffect(() => {
    if (
      focusedLayout.current &&
      focusedLayout.current.narrow !== narrow &&
      document.activeElement === document.body
    )
      searchInput.current?.focus();
  }, [narrow, searchInput]);
  const [filters, setFilters] = useState<Filters>(
    paidIn ? { ...defaults, status: "Paid", month: paidIn } : defaults,
  );
  const [requestedPage, setPage] = useState(1);
  const filtered = useMemo(() => filterRows(rows, filters), [rows, filters]);
  // Keep the requested page so Undo can return to a restored last row.
  const page = Math.min(requestedPage, Math.max(1, Math.ceil(filtered.length / perPage)));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  const selection = useSelection(
    visible.map((i) => i.id),
    "invoices",
  );
  const [hidden, setHidden] = useState<string[]>([]);
  const widths = useColumnWidths("invoices", columnDefaults, hidden);
  function update(changes: Partial<Filters>) {
    if (changes.month !== undefined) onMonthChange(changes.month || currentMonth);
    setFilters({ ...filters, ...changes });
    setPage(1);
  }
  const chips = [
    ...(["search", "status", "month", "start", "end"] as const).flatMap((key) =>
      filters[key]
        ? [
            {
              label: `${{ month: "Month", start: "From", end: "Through", status: "Status", search: "Search" }[key]} · ${key === "month" ? displayDate(filters[key], "month") : key === "start" || key === "end" ? displayDate(filters[key]) : filters[key]}`,
              remove: () => update({ [key]: "" }),
            },
          ]
        : [],
    ),
    ...(filters.customers ?? []).map((name) => ({
      label: `Customer · ${name}`,
      remove: () => update({ customers: filters.customers?.filter((n) => n !== name) }),
    })),
  ];
  function clearFilters() {
    update({ search: "", status: "", month: "", start: "", end: "", customers: [] });
    searchInput.current?.focus();
  }
  const activeFilters = !!chips.length && (
    <FilterBar clearLabel="Reset filters" onClear={clearFilters}>
      {chips.map(({ label, remove }) => (
        <FilterChip
          key={label}
          label={label}
          onRemove={() => {
            remove();
            searchInput.current?.focus();
          }}
        />
      ))}
    </FilterBar>
  );
  function sort(field: SortField) {
    update({ field, ascending: filters.field === field ? !filters.ascending : true });
  }
  function column(field: SortField, name: string) {
    const current = filters.field === field;
    return (
      <TableSortHead
        style={widths.style(name)}
        align={field === "amount" ? "end" : undefined}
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
              disabled: blocked.includes(i.id),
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
      <div className="ledger-toolbar" data-selecting={selection.mode || undefined}>
        <div className="ledger-tools" {...trackTools}>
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
          {!narrow && (
            <>
              <QuickFilters filters={filters} update={update} />
              <Tooltip content="Export filtered invoices as CSV">
                <IconButton
                  data-kubai-trigger
                  aria-label="Export invoices"
                  variant="secondary"
                  disabled={!ready || !filtered.length}
                  onClick={() => download(filtered)}
                >
                  <DownloadIcon motion={filtered.length > 0} />
                </IconButton>
              </Tooltip>
            </>
          )}
        </div>
        <div className="selection-tools ledger-actions">
          {!selection.mode && <MoreFilters filters={filters} rows={rows} update={update} />}
          <RecordTools
            noun="invoices"
            selection={selection}
            hasRows={filtered.length > 0}
            items={[
              {
                label: "Export invoices",
                icon: <DownloadIcon size={16} />,
                onClick: () => download(filtered),
                disabled: !ready || !filtered.length,
              },
            ]}
            views={{
              scope: "invoices",
              current: {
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
              },
              restore: (view) => {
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
              },
            }}
            columns={{
              widths: widths.controls,
              columns: ["Issued", "Due date"],
              hidden,
              onChange: (next) => {
                setHidden(next);
                if (
                  (filters.field === "issued" && next.includes("Issued")) ||
                  (filters.field === "due" && next.includes("Due date"))
                )
                  sort("amount");
              },
            }}
          />
        </div>
        <div className="ledger-results">
          <span aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "invoice" : "invoices"}
          </span>
          {!!filtered.length && (
            <fieldset className="ledger-mobile-sort" aria-label="Sort invoices">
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
            </fieldset>
          )}
        </div>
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
      {activeFilters && (
        <div {...trackTools}>
          {narrow && chips.length > 1 ? (
            <Collapsible
              trigger={
                <Button size="sm" variant="ghost">
                  <CollapsibleIndicator /> {chips.length} active filters
                </Button>
              }
            >
              {activeFilters}
            </Collapsible>
          ) : (
            activeFilters
          )}
        </div>
      )}
      {filtered.length ? (
        <>
          <DataTable {...widths.tableProps} className="ledger-table" aria-label="Invoices">
            <TableHeader>
              <DataTableRow>
                <TableHead style={widths.style("Invoice")}>Invoice</TableHead>
                <TableHead style={widths.style("Customer")}>Customer</TableHead>
                {column("issued", "Issued")}
                {column("due", "Due date")}
                <TableHead style={widths.style("Status")}>Status</TableHead>
                {column("amount", "Amount")}
                <TableHead style={widths.style("Actions")}>
                  <span className="sr-only">{selection.mode ? "Select" : "Actions"}</span>
                </TableHead>
              </DataTableRow>
            </TableHeader>
            <TableBody>
              {visible.map((i) => (
                <DataTableRow
                  key={i.id}
                  aria-busy={pending.includes(i.id) || undefined}
                  selected={selection.selected.has(i.id)}
                >
                  <TableCell>
                    <ContextMenu
                      items={commands(i)}
                      trigger={
                        <button type="button" disabled={!ready} onClick={() => show(i)}>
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
                    {pending.includes(i.id) ? <span>Saving…</span> : <InvoiceStatus invoice={i} />}
                  </TableCell>
                  <TableCell align="end">{pesos(i.amount)}</TableCell>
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
                </DataTableRow>
              ))}
            </TableBody>
          </DataTable>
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
          state={rows.length ? "filtered" : "first-use"}
          icon={<LayeredInvoiceIcon size={64} />}
          title={rows.length ? "No matching invoices" : "No invoices yet"}
          description={
            rows.length
              ? "Try another customer, invoice number or date."
              : "Create an invoice to get started."
          }
          role="status"
        >
          {chips.length > 0 && (
            <Button size="sm" variant="ghost" onClick={clearFilters}>
              Show all invoices
            </Button>
          )}
        </EmptyState>
      )}
    </>
  );
}
