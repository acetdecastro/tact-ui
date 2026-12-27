"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Collapsible, CollapsibleIndicator, Inline, Notice, Stack, Text } from "@tact-ui/react";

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

export function FailureSimulator({ product }: { product: keyof typeof scenarios }) {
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
