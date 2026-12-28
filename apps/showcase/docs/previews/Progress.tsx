"use client";
import { useState } from "react";
import {
  IconButton,
  Inline,
  Label,
  MinusIcon,
  PlusIcon,
  Progress,
  Stack,
  Switch,
  Text,
} from "@tact-ui/react";

export function ProgressExample() {
  const [done, setDone] = useState(3);
  const [steps, setSteps] = useState(true);
  const total = 5;
  const count = `${done} of ${total}`;
  return (
    <Stack style={{ width: "min(100%, 20rem)" }}>
      <Inline style={{ justifyContent: "space-between" }}>
        <Text>Website launch</Text>
        <output>{count}</output>
      </Inline>
      <Progress
        aria-label="Tasks completed"
        aria-valuetext={count}
        value={done}
        max={total}
        variant={steps ? "segmented" : "continuous"}
      />
      <Inline gap="sm" style={{ justifyContent: "space-between" }}>
        <Label style={{ display: "flex", alignItems: "center", gap: "var(--tact-space-2)" }}>
          <Switch checked={steps} onCheckedChange={setSteps} /> Show steps
        </Label>
        <Inline gap="xs">
          <IconButton aria-label="Reopen task" disabled={!done} onClick={() => setDone(done - 1)}>
            <MinusIcon />
          </IconButton>
          <IconButton
            aria-label="Complete task"
            disabled={done === total}
            onClick={() => setDone(done + 1)}
          >
            <PlusIcon />
          </IconButton>
        </Inline>
      </Inline>
    </Stack>
  );
}
