"use client";

import { useEffect, useRef, useState } from "react";
import { configs, normal, resetDemo, useDemo, type Product, type Options } from "./demo";
import {
  AlertDialog,
  Select,
  Switch,
  Label,
  Button,
  Collapsible,
  CollapsibleIndicator,
  Inline,
  Notice,
  Stack,
  Text,
} from "@tact-ui/react";

const scenarios = {
  folio: {
    error: "Reading history couldn’t sync.",
    warning: "One reading session is waiting to sync.",
    success: "Reading history synced.",
  },
  ledger: {
    error: "Invoices couldn’t sync.",
    warning: "One invoice is waiting to sync.",
    success: "Invoices synced.",
  },
  relay: {
    error: "Workspace couldn’t sync.",
    warning: "One task is waiting to sync.",
    success: "Workspace synced.",
  },
};

function Preview({ product }: { product: keyof typeof scenarios }) {
  const [tone, setTone] = useState<"error" | "warning" | "success" | null>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const retry = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Keep recovery reachable in short settings panels without taking focus.
    if (tone) retry.current?.scrollIntoView({ block: "nearest" });
  }, [tone]);

  function finish(next: "success" | null) {
    origin.current?.focus();
    setTone(next);
  }

  return (
    <Collapsible
      onOpenChange={(open) => {
        if (!open) setTone(null);
      }}
      trigger={
        <Button variant="ghost" size="sm">
          <CollapsibleIndicator /> Simulate failure
        </Button>
      }
    >
      <Stack gap="sm" className="p-2">
        <Text as="p" size="label" tone="secondary">
          Preview a sync issue and retry. Your data stays unchanged.
        </Text>
        <Inline gap="sm">
          {(["error", "warning"] as const).map((issue) => (
            <Button
              key={issue}
              variant="secondary"
              size="sm"
              onClick={(event) => {
                origin.current = event.currentTarget;
                setTone(issue);
              }}
            >
              {issue === "error" ? "Error" : "Warning"}
            </Button>
          ))}
        </Inline>
        <Notice
          tone={tone ?? "neutral"}
          message={tone && scenarios[product][tone]}
          action={
            tone !== "success" && (
              <Button ref={retry} size="sm" variant="ghost" onClick={() => finish("success")}>
                Retry
              </Button>
            )
          }
          dismissLabel="Dismiss simulation"
          onDismiss={() => finish(null)}
        />
      </Stack>
    </Collapsible>
  );
}

export function FailureSimulator({ product }: { product: Product }) {
  const state = useDemo(product);
  const [pending, setPending] = useState<Options | null>(null);
  function change(patch: Partial<Options>) {
    const next = { ...state, ...patch };
    if (state.sandbox && !next.sandbox) {
      setPending(next);
      return;
    }
    if (next.sandbox !== state.sandbox || patch === normal) resetDemo(product, next);
    else configs[product].write(next);
  }
  return (
    <Stack gap="xs">
      <Collapsible
        trigger={
          <Button size="sm" variant="ghost">
            <CollapsibleIndicator />
            Demo controls
          </Button>
        }
      >
        <Stack gap="sm" className="p-2">
          <Text size="label" tone="secondary">
            Settings apply to this demo in the current tab.
          </Text>
          <Label className="grid gap-2">
            Response behavior
            <Select
              aria-label="Response behavior"
              value={state.mode}
              options={["Normal", "Slow", "Fail"].map((label) => ({
                value: label.toLowerCase(),
                label,
              }))}
              onValueChange={(mode) => change({ mode: mode as Options["mode"] })}
            />
          </Label>
          {state.mode === "slow" && (
            <Label className="grid gap-2">
              Simulated latency
              <Select
                aria-label="Simulated latency"
                value={state.latency}
                options={["500", "1500", "3000"].map((value) => ({ value, label: `${value} ms` }))}
                onValueChange={(latency) => change({ latency })}
              />
            </Label>
          )}
          <Label className="grid gap-2">
            Next action
            <Select
              aria-label="Next action"
              value={state.next}
              options={["Default", "Success", "Warning", "Error"].map((label) => ({
                value: label.toLowerCase(),
                label,
              }))}
              onValueChange={(next) => change({ next: next as Options["next"] })}
            />
          </Label>
          <Inline>
            <Switch
              aria-label="Preview loading"
              checked={state.previewLoads}
              onCheckedChange={(previewLoads) => change({ previewLoads })}
            />
            Preview loading
          </Inline>
          <Text size="label" tone="secondary">
            Show placeholders for one second when opening data.
          </Text>
          <Inline>
            <Switch
              aria-label="Empty data"
              checked={state.sandbox}
              onCheckedChange={(sandbox) => change({ sandbox })}
            />
            Empty data
          </Inline>
          <Text size="label" tone="secondary">
            Use a temporary sandbox. Restoring discards its records.
          </Text>
          <Inline>
            <Switch
              aria-label="Offline mode"
              checked={state.offline}
              onCheckedChange={(offline) => change({ offline })}
            />
            Offline mode
          </Inline>
          <Button size="sm" variant="secondary" onClick={() => change(normal)}>
            Reset demo controls
          </Button>
        </Stack>
      </Collapsible>
      <Preview product={product} />
      <AlertDialog
        open={!!pending}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        title="Restore original data?"
        description="Temporary sandbox changes will be discarded."
        cancelLabel="Keep sandbox"
        confirmLabel="Restore"
        destructive
        onConfirm={() => {
          if (pending) resetDemo(product, pending);
          setPending(null);
        }}
      />
    </Stack>
  );
}
export function DemoIndicator({ product }: { product: Product }) {
  const state = useDemo(product);
  const [confirm, setConfirm] = useState(false);
  const message = [
    state.sandbox && "Temporary sandbox",
    state.offline && "Offline",
    state.mode === "fail" && "Saves fail",
    state.mode === "slow" && `Delay ${state.latency} ms`,
    state.next !== "default" && `Next save · ${state.next}`,
  ]
    .filter(Boolean)
    .join(" · ");
  if (!message) return null;
  return (
    <>
      <Notice
        tone={state.offline ? "warning" : "information"}
        message={message}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (state.sandbox ? setConfirm(true) : resetDemo(product))}
          >
            {state.sandbox ? "Restore data" : "Reset demo controls"}
          </Button>
        }
      />
      <AlertDialog
        title="Restore original data?"
        description="Temporary sandbox changes will be discarded."
        open={confirm}
        onOpenChange={setConfirm}
        cancelLabel="Keep sandbox"
        confirmLabel="Restore"
        destructive
        onConfirm={() => resetDemo(product)}
      />
    </>
  );
}
