"use client";

import { useSyncExternalStore } from "react";
import { AlertDialog, Button, Notice } from "@tact-ui/react";
import { configs, reserveSave } from "../components/demo";
import type { Invoice } from "./data";
import { updateRecords } from "./records";

// This queue belongs to the tab. Route changes replace the list and dashboard,
// while Reset and leaving the sandbox invalidate every outstanding operation.
type Payment = {
  id: string;
  sandbox: boolean;
  phase: "pending" | "warning" | "offline" | "fail" | "error";
  timer?: number;
};
const empty: Payment[] = [];
let jobs = empty;
const subscribers = new Set<() => void>();
function subscribe(update: () => void) {
  subscribers.add(update);
  return () => {
    subscribers.delete(update);
  };
}
export function usePayments() {
  return useSyncExternalStore(
    subscribe,
    () => jobs,
    () => empty,
  );
}
function publish(next: Payment[]) {
  if (!jobs.length && next.length) window.addEventListener("tact-cancel-ledger", reset);
  if (!next.length) window.removeEventListener("tact-cancel-ledger", reset);
  jobs = next;
  for (const update of subscribers) update();
}
function reset() {
  for (const job of jobs) window.clearTimeout(job.timer);
  publish(empty);
}
function remove(job: Payment) {
  window.clearTimeout(job.timer);
  publish(jobs.filter((item) => item !== job));
}
function settle(job: Payment) {
  if (!jobs.includes(job)) return;
  remove(job);
  if (configs.ledger.snapshot().sandbox !== job.sandbox) return;
  updateRecords(job.sandbox, (records) =>
    records.settled.includes(job.id)
      ? records
      : {
          ...records,
          settled: [job.id, ...records.settled],
          undoId: job.id,
        },
  );
}
export function markPaid({ id, paid }: Pick<Invoice, "id" | "paid">) {
  if (paid || jobs.some((job) => job.id === id)) return;
  const { sandbox, offline, mode, next, latency } = reserveSave("ledger");
  const job: Payment = {
    id,
    sandbox,
    phase: offline ? "offline" : mode === "fail" ? "fail" : "pending",
  };
  publish([...jobs, job]);
  if (job.phase !== "pending") return;
  function finish() {
    if (!jobs.includes(job)) return;
    if (next === "error" || next === "warning")
      publish(jobs.map((item) => (item === job ? { ...job, phase: next } : item)));
    else settle(job);
  }
  if (mode === "slow") job.timer = window.setTimeout(finish, Number(latency));
  else finish();
}
function retry(job: Payment) {
  remove(job);
  const state = configs.ledger.snapshot();
  if (job.phase === "offline") configs.ledger.write({ ...state, offline: false });
  if (job.phase === "fail") configs.ledger.write({ ...state, mode: "normal" });
  markPaid({ id: job.id });
}
export function PaymentFeedback({ jobs }: { jobs: Payment[] }) {
  const warning = jobs.find((job) => job.phase === "warning");
  return (
    <>
      {jobs.map((job) =>
        job.phase === "pending" ? (
          <p key={job.id} className="tact-hint" role="status">
            Saving payment for {job.id}…
          </p>
        ) : job.phase === "warning" ? null : (
          <Notice
            key={job.id}
            tone="error"
            role="alert"
            message={`${job.id} · ${job.phase === "offline" ? "Offline." : job.phase === "fail" ? "Failure simulation is on." : "Payment couldn’t be saved."}`}
            onDismiss={() => remove(job)}
            action={
              <Button size="sm" variant="ghost" onClick={() => retry(job)}>
                {job.phase === "offline"
                  ? "Reconnect and retry"
                  : job.phase === "fail"
                    ? "Resume and retry"
                    : "Retry"}
              </Button>
            }
          />
        ),
      )}
      {warning && (
        <AlertDialog
          key={warning.id}
          open
          title="Continue with this payment?"
          description={`Sync is delayed. Mark ${warning.id} as paid locally?`}
          confirmLabel="Continue"
          onConfirm={() => settle(warning)}
          onOpenChange={(open) => {
            if (!open) remove(warning);
          }}
        />
      )}
    </>
  );
}
