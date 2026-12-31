"use client";
import { PaymentFeedback, usePayments, markPaid } from "./payments";
import { useDemo } from "../components/demo";
import { DemoIndicator } from "../components/FailureSimulator";
import {
  Avatar,
  Button,
  CalendarIcon,
  ChartBarIcon,
  Dialog,
  Drawer,
  IconButton,
  InvoiceIcon,
  DuotoneInvoiceIcon,
  LayoutDashboardIcon,
  DuotoneLayoutDashboardIcon,
  Notice,
  Popover,
  Select,
  SettingsIcon,
  UsersIcon,
} from "@tact-ui/react";
import { DataPreview, ExampleLink as Link } from "../components/ExampleLoading";
import { useEffect, useMemo, useRef, useState } from "react";
import { FailureSimulator } from "../components/FailureSimulator";
import { Appearance } from "../components/Appearance";
import { Customer, InvoiceDetails, Metrics, NewInvoice } from "./components";
import { Dashboard } from "./Dashboard";
import {
  currentMonth,
  customerTotals,
  displayDate,
  type Invoice,
  monthOptions,
  months,
  pesos,
  series,
  summary,
  today,
} from "./data";
import { InvoiceList } from "./InvoiceList";
import { ledgerRows, useRecords, updateRecords } from "./records";

type View = "Overview" | "Invoices";

function CustomerReport({ rows }: { rows: Invoice[] }) {
  return (
    <dl className="ledger-detail">
      {customerTotals(rows).map(([name, amount]) => (
        <div key={name}>
          <dt>
            <Customer name={name} />
          </dt>
          <dd>{pesos(amount)}</dd>
        </div>
      ))}
    </dl>
  );
}

function PaymentReport({ rows }: { rows: Invoice[] }) {
  return (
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
  );
}

function Header({ rows, view }: { rows: Invoice[]; view: View }) {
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
              ["Overview", "dashboard", LayoutDashboardIcon, DuotoneLayoutDashboardIcon],
              ["Invoices", "invoices", InvoiceIcon, DuotoneInvoiceIcon],
            ] as const
          ).map(([name, path, Icon, SelectedIcon]) => (
            <Button
              key={name}
              nativeButton={false}
              render={<Link role="link" href={`/examples/${path}`} />}
              variant="ghost"
              aria-current={view === name ? "page" : undefined}
            >
              {view === name ? <SelectedIcon /> : <Icon />}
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
            <CustomerReport rows={rows} />
          </Dialog>
          <Popover
            title="Reports"
            description="Payments received over the last six months"
            trigger={
              <Button variant="ghost">
                <ChartBarIcon />
                Reports
              </Button>
            }
          >
            <PaymentReport rows={rows} />
          </Popover>
        </nav>
        <div className="ledger-settings">
          <Popover
            title="Ledger settings"
            align="end"
            trigger={
              <IconButton aria-label="Settings">
                <SettingsIcon size={24} />
              </IconButton>
            }
          >
            <Appearance />
            <p className="tact-description">
              This demo uses Philippine pesos and a fixed date of {displayDate(today)}. New invoices and
              payments stay in this browser tab.
            </p>
            <FailureSimulator product="ledger" />
          </Popover>
          <Avatar className="ledger-avatar" name="A. D." />
        </div>
      </div>
    </header>
  );
}

export function Ledger(props: { view: View; paidIn?: string }) {
  const { sandbox } = useDemo("ledger");
  return <LedgerContent key={String(sandbox)} sandboxed={sandbox} {...props} />;
}
function LedgerContent({
  view,
  paidIn,
  sandboxed,
}: {
  view: View;
  paidIn?: string;
  sandboxed: boolean;
}) {
  const [records, saveRecords, temporary] = useRecords(sandboxed);
  const rows = useMemo(() => ledgerRows(records, sandboxed), [records, sandboxed]);
  const payments = usePayments();
  const paidMonth = paidIn && months.includes(paidIn) ? paidIn : undefined;
  const [month, setMonth] = useState(paidMonth ?? currentMonth);
  const monthly = useMemo(() => summary(rows, month), [rows, month]);
  const [createdNotice, setCreatedNotice] = useState<Invoice | null>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const paid = records.undoId ? rows.find((row) => row.id === records.undoId) : undefined;
  const paidId = paid?.id;
  const previousPaid = useRef(paidId);
  useEffect(() => {
    if (paidId && previousPaid.current !== paidId) {
      setCreatedNotice(null);
      if (!document.querySelector('[role="dialog"]:not([inert])')) undo.current?.focus();
    }
    previousPaid.current = paidId;
  }, [paidId]);
  function finishNotice(revert: boolean) {
    const row = paid ?? createdNotice;
    if (paid) {
      const settled = revert ? records.settled.filter((id) => id !== paid.id) : records.settled;
      saveRecords({ ...records, settled, undoId: undefined });
    }
    setCreatedNotice(null);
    requestAnimationFrame(() => {
      const trigger = row && document.getElementById(`ledger-actions-${row.id}`);
      (trigger ?? heading.current)?.focus();
    });
  }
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
        <DemoIndicator product="ledger" />
        <PaymentFeedback jobs={payments} />
        <div className="ledger-title">
          <h1 ref={heading} tabIndex={-1}>
            {view}
          </h1>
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
              updateRecords(sandboxed, (current) => ({
                ...current,
                created: [row, ...current.created],
                undoId: undefined,
              }));
              setMonth(currentMonth);
              setCreatedNotice(row);
            }}
          />
        </div>
        <Notice
          className="ledger-notice"
          tone="success"
          message={
            paid
              ? `${paid.id} marked as paid · ${pesos(paid.amount)}`
              : createdNotice && `${createdNotice.id} created`
          }
          action={
            paid ? (
              <Button ref={undo} size="sm" variant="ghost" onClick={() => finishNotice(true)}>
                Undo
              </Button>
            ) : (
              createdNotice && (
                <Button size="sm" variant="ghost" onClick={() => showDetail(createdNotice)}>
                  View invoice
                </Button>
              )
            )
          }
          onDismiss={() => finishNotice(false)}
        />
        {temporary && (
          <Notice
            className="ledger-notice"
            tone="warning"
            message="Storage is unavailable. Changes only last until you reload."
          />
        )}
        <DataPreview view={overview ? "dashboard" : "invoices"} skip={!!createdNotice} />
        <Metrics data={monthly} month={month} />
        {overview ? (
          <Dashboard rows={rows} data={monthly} month={month} show={showDetail} />
        ) : (
          <InvoiceList
            key={rows.length}
            rows={rows}
            show={showDetail}
            paidIn={createdNotice ? undefined : paidMonth}
            pending={payments.filter((job) => job.phase === "pending").map((job) => job.id)}
            blocked={payments.map((job) => job.id)}
            onMarkPaid={markPaid}
            onMonthChange={setMonth}
          />
        )}
        <p className="ledger-note">
          Totals for {displayDate(month, "month")} · Outstanding includes overdue invoices.
        </p>
        <Drawer title={detail?.id} open={detailOpen} onOpenChange={setDetailOpen}>
          {detail && <InvoiceDetails invoice={rows.find((row) => row.id === detail.id) ?? detail} />}
        </Drawer>
      </main>
    </div>
  );
}
