"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Button,
  CalendarIcon,
  ChartBarIcon,
  Dialog,
  IconButton,
  InvoiceIcon,
  LayoutDashboardIcon,
  Select,
  SettingsIcon,
  UsersIcon,
  XIcon,
} from "@tact-ui/react";
import { Appearance } from "../components/Appearance";
import {
  type Invoice,
  currentMonth,
  displayDate,
  invoices,
  monthOptions,
  months,
  pesos,
  series,
  today,
  total,
} from "./data";
import { Customer, InvoiceDetails, Metrics, NewInvoice } from "./components";
import { Dashboard } from "./Dashboard";
import { InvoiceList } from "./InvoiceList";

type View = "Overview" | "Invoices";
const storageKey = "tact-ledger-created-v1";
let memory = "";
function subscribe(update: () => void) {
  window.addEventListener(storageKey, update);
  return () => window.removeEventListener(storageKey, update);
}
function snapshot() {
  try {
    return sessionStorage.getItem(storageKey) || memory;
  } catch {
    return memory;
  }
}
function readCreated(raw: string): Invoice[] {
  if (!raw) return [];
  try {
    const rows: Invoice[] = JSON.parse(raw);
    return rows.filter(
      (i) =>
        typeof i.customer === "string" &&
        i.customer.trim() &&
        /^INV-\d+$/.test(i.id) &&
        Number.isSafeInteger(i.amount) &&
        i.amount > 0 &&
        i.issued === today &&
        typeof i.due === "string" &&
        Number.isFinite(Date.parse(i.due)),
    );
  } catch {
    return [];
  }
}

function Header({ rows, view }: { rows: Invoice[]; view: View }) {
  const customers = Array.from(new Set(rows.map((i) => i.customer))).sort();
  return (
    <header className="ledger-head">
      <div>
        <Link href="/examples/dashboard" className="ledger-brand">
          <svg viewBox="0 0 36 32" fill="currentColor" aria-hidden="true">
            <path d="M0 24 12 1H30L18 24ZM5 31 7.5 26.5H19.5L29 8H36L24 31Z" />
          </svg>
          Ledger
        </Link>
        <nav aria-label="Ledger">
          {(
            [
              ["Overview", "dashboard", LayoutDashboardIcon],
              ["Invoices", "invoices", InvoiceIcon],
            ] as const
          ).map(([name, path, Icon]) => (
            <Button
              key={name}
              nativeButton={false}
              render={<Link role="link" href={`/examples/${path}`} />}
              variant="ghost"
              aria-current={view === name ? "page" : undefined}
            >
              <Icon />
              {name}
            </Button>
          ))}
          <Dialog
            title="Customers"
            description="Total invoiced across all dates"
            trigger={
              <Button variant="ghost">
                <UsersIcon />
                Customers
              </Button>
            }
          >
            <dl className="ledger-detail">
              {customers.map((name) => (
                <div key={name}>
                  <dt>
                    <Customer name={name} />
                  </dt>
                  <dd>{pesos(total(rows.filter((i) => i.customer === name)))}</dd>
                </div>
              ))}
            </dl>
          </Dialog>
          <Dialog
            title="Reports"
            description="Payments received over the last six months"
            trigger={
              <Button variant="ghost">
                <ChartBarIcon />
                Reports
              </Button>
            }
          >
            <dl className="ledger-detail">
              {series(rows, currentMonth)
                .reverse()
                .map((point) => (
                  <div key={point.month}>
                    <dt>{displayDate(point.month, "month")}</dt>
                    <dd>{pesos(point.amount)}</dd>
                  </div>
                ))}
            </dl>
          </Dialog>
        </nav>
        <div className="ledger-settings">
          <Dialog
            title="Ledger settings"
            trigger={
              <IconButton aria-label="Settings">
                <SettingsIcon size={24} />
              </IconButton>
            }
          >
            <Appearance />
            <p className="tact-description">
              This demo uses Philippine pesos and a fixed date of {displayDate(today)}. Invoices you
              create stay in this browser tab.
            </p>
          </Dialog>
          <span className="ledger-avatar">AD</span>
        </div>
      </div>
    </header>
  );
}

export function Ledger({ view, paidIn }: { view: View; paidIn?: string }) {
  const created = readCreated(useSyncExternalStore(subscribe, snapshot, () => ""));
  const rows = [...created, ...invoices];
  const [notice, setNotice] = useState<Invoice | null>(null);
  const [month, setMonth] = useState(currentMonth);
  const [detail, setDetail] = useState<Invoice | null>(null);
  // Keep the invoice in place while the dialog fades out.
  const [detailOpen, setDetailOpen] = useState(false);
  function showDetail(invoice: Invoice) {
    setDetail(invoice);
    setDetailOpen(true);
  }
  const overview = view === "Overview";
  return (
    <div className="ledger">
      <Header view={view} rows={rows} />
      <main id="main" className={overview ? "ledger-overview" : "ledger-invoices"}>
        <div className="ledger-title">
          <h1>{view}</h1>
          {overview && (
            <Select
              aria-label="Month"
              options={monthOptions}
              value={month}
              icon={<CalendarIcon />}
              onValueChange={setMonth}
            />
          )}
          <NewInvoice
            rows={rows}
            save={(row) => {
              memory = JSON.stringify([row, ...created]);
              try {
                sessionStorage.setItem(storageKey, memory);
              } catch {
                /* Keep the in-memory copy. */
              }
              window.dispatchEvent(new Event(storageKey));
              setMonth(currentMonth);
              setNotice(row);
            }}
          />
        </div>
        <div role="status">
          {notice && (
            <div className="ledger-notice">
              {notice.id} created
              <button onClick={() => showDetail(notice)} type="button">
                View invoice
              </button>
              <IconButton aria-label="Dismiss" size="sm" onClick={() => setNotice(null)}>
                <XIcon size={16} />
              </IconButton>
            </div>
          )}
        </div>
        <Metrics rows={rows} month={month} />
        {overview ? (
          <Dashboard rows={rows} month={month} show={showDetail} />
        ) : (
          <InvoiceList
            key={rows.length}
            rows={rows}
            show={showDetail}
            paidIn={paidIn && months.includes(paidIn) && !notice ? paidIn : undefined}
          />
        )}
        <p className="ledger-note">
          Totals for {displayDate(month, "month")} · Outstanding includes overdue invoices.
        </p>
        <Dialog title={detail?.id} open={detailOpen} onOpenChange={setDetailOpen}>
          {detail && <InvoiceDetails invoice={detail} />}
        </Dialog>
      </main>
    </div>
  );
}
