"use client";
import { useState } from "react";
import { Button, Inline, Metric, Stack } from "@tact-ui/react";

export function MetricExample() {
  const [visible, setVisible] = useState(true);
  return (
    <Stack style={{ alignItems: "center" }}>
      <Metric
        label="Paid this month"
        value={visible ? "₱126,000.00" : "Hidden"}
        style={{ textAlign: "center" }}
      />
      <Inline>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setVisible(!visible)}
          alternate={{ when: visible, content: "Hide amount" }}
        >
          Show amount
        </Button>
      </Inline>
    </Stack>
  );
}
