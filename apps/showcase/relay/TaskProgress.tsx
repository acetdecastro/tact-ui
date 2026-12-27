import { Progress } from "@tact-ui/react";

export function TaskProgress({ done, total }: { done: number; total: number }) {
  if (!total) return null;
  return (
    <Progress
      className="relay-progress"
      variant="segmented"
      value={done}
      max={total}
      aria-label="Tasks completed"
      aria-valuetext={`${done} of ${total}`}
    />
  );
}
