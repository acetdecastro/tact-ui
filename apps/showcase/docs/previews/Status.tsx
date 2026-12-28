"use client";
import { useState } from "react";
import { Button, Inline, Status, Text } from "@tact-ui/react";

export function StatusExample() {
  const [paid, setPaid] = useState(false);
  return (
    <Inline>
      <Text>INV-1047</Text>
      <Status role="status" tone={paid ? "success" : "warning"} style={{ minWidth: "9ch" }}>
        {paid ? "Paid" : "Pending"}
      </Status>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setPaid(!paid)}
        alternate={{ when: paid, content: "Undo payment" }}
      >
        Mark as paid
      </Button>
    </Inline>
  );
}
