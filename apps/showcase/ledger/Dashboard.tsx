import {
  LineChart,
  Trend,
  ArrowUpRightIcon,
  Button,
  EmptyState,
  LayeredInvoiceIcon,
} from "@tact-ui/react";
import { ExampleLink as Link } from "../components/ExampleLoading";
import { useMemo } from "react";
import { Customer } from "./components";
import { type Invoice, type MonthlySummary, displayDate, pesos, series, statuses } from "./data";

function Payments({ rows, month }: { rows: Invoice[]; month: string }) {
  const points = useMemo(() => series(rows, month), [rows, month]);
  const peak = Math.max(...points.map((p) => p.amount));
  // Keep six evenly spaced, exact labels even after high-value payments.
  const [unit, suffix] =
    peak >= 100_000_000_000
      ? ([100_000_000_000, "B"] as const)
      : peak >= 100_000_000
        ? ([100_000_000, "M"] as const)
        : ([100_000, "k"] as const);
  const increment = suffix === "k" ? 500_000 : peak < unit * 10 ? unit / 10 : unit;
  const step = Math.max(1, Math.ceil(peak / 6 / increment)) * increment;
  const ticks = Array.from({ length: 7 }, (_, i) => (6 - i) * step);
  const previous = points.at(-2)?.amount ?? 0;
  const current = points.at(-1)?.amount ?? 0;
  return (
    <section className="ledger-payments">
      <h2>Payments received</h2>
      <p>
        Last 6 months{" "}
        {previous > 0 && (
          <Trend
            change={Math.round(((current - previous) * 100) / previous)}
            unit="%"
            label="vs last month"
          />
        )}
      </p>
      <div className="ledger-plot">
        {ticks.map((amount, i) => (
          <div aria-hidden="true" key={amount} style={{ top: `${(100 * i) / 6}%` }}>
            <span>{amount ? `${amount / unit}${suffix}` : 0}</span>
          </div>
        ))}
        <LineChart
          label="Monthly payments"
          ceiling={step * 6}
          points={points.map((point) => ({
            label: displayDate(point.month, "short"),
            value: point.amount,
            formatted: pesos(point.amount),
          }))}
        />
      </div>
      <dl className="sr-only">
        {points.map((point) => (
          <div key={point.month}>
            <dt>{displayDate(point.month, "month")}</dt>
            <dd>{pesos(point.amount)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Breakdown({ data }: { data: MonthlySummary }) {
  const count = data.issued.length;
  const paid = (100 * data.counts.Paid) / count;
  const unpaid = 100 - (100 * data.counts.Overdue) / count;
  return (
    <section>
      <h2>Invoice status</h2>
      {count > 0 ? (
        <div className="ledger-breakdown">
          <div
            className="ledger-ring"
            style={{
              background: `conic-gradient(var(--paid) ${paid}%, var(--pending) ${paid}% ${unpaid}%, var(--overdue) ${unpaid}%)`,
            }}
          >
            <div>
              <strong>{count}</strong>
              {count === 1 ? "Invoice" : "Invoices"}
            </div>
          </div>
          <dl>
            {statuses.map((status) => (
              <div key={status}>
                <dt>
                  <span style={{ background: `var(--${status.toLowerCase()})` }} />
                  {status}
                </dt>
                <dd>{data.counts[status]}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <EmptyState title="No invoices this month" icon={<LayeredInvoiceIcon size={48} />} />
      )}
    </section>
  );
}

export function Dashboard({
  rows,
  data,
  month,
  show,
}: {
  rows: Invoice[];
  data: MonthlySummary;
  month: string;
  show: (row: Invoice) => void;
}) {
  return (
    <>
      <div className="ledger-charts">
        <Payments rows={rows} month={month} />
        <Breakdown data={data} />
      </div>
      <section className="ledger-recent">
        <div>
          <h2>Recent payments</h2>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link role="link" href={`/examples/invoices?paidIn=${month}`} />}
          >
            View all <ArrowUpRightIcon />
          </Button>
        </div>
        {data.payments.length > 0 ? (
          <ul>
            {data.payments.slice(0, 3).map((i) => (
              <li key={i.id}>
                <button type="button" onClick={() => show(i)}>
                  <Customer name={i.customer} />
                  <span>{i.id}</span>
                  {i.paid && <time dateTime={i.paid}>{displayDate(i.paid, "day")}</time>}
                  <span>{pesos(i.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No payments this month" icon={<LayeredInvoiceIcon size={48} />} />
        )}
      </section>
    </>
  );
}
