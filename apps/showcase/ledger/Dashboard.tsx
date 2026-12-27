import { ArrowUpRightIcon, Button, EmptyState, LayeredInvoiceIcon } from "@tact-ui/react";
import Link from "next/link";
import { Customer } from "./components";
import { type Invoice, displayDate, pesos, series, statuses, summary } from "./data";

function Payments({ rows, month }: { rows: Invoice[]; month: string }) {
  const points = series(rows, month);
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
  const coordinates = points.map(({ amount }, i) => ({
    x: 4.5 + i * 18,
    y: 100 * (1 - amount / (step * 6)),
  }));
  return (
    <section className="ledger-payments">
      <h2>Payments received</h2>
      <p>Last 6 months</p>
      <div className="ledger-plot" aria-hidden="true">
        {ticks.map((amount, i) => (
          <div key={amount} style={{ top: `${(100 * i) / 6}%` }}>
            <span>{amount ? `${amount / unit}${suffix}` : 0}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline
            points={coordinates.map((p) => `${p.x},${p.y}`).join(" ")}
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {points.map((point, i) => (
          <span key={point.month} style={{ left: `${coordinates[i].x}%` }}>
            <span className="ledger-point" style={{ top: `${coordinates[i].y}%` }} />
            <span className="ledger-point-label">{displayDate(point.month, "short")}</span>
          </span>
        ))}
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

function Breakdown({ data }: { data: ReturnType<typeof summary> }) {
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
  month,
  show,
}: {
  rows: Invoice[];
  month: string;
  show: (row: Invoice) => void;
}) {
  const data = summary(rows, month);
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
