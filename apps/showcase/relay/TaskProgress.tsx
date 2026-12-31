import { Progress } from "@tact-ui/react";

export function TaskProgress({
  done,
  total,
  pending,
}: {
  done: number;
  total: number;
  pending?: boolean;
}) {
  if (!total) return null;
  return (
    <Progress
      className="relay-progress"
      aria-busy={pending || undefined}
      data-complete={!pending && done === total}
      variant="segmented"
      value={done}
      max={total}
      aria-label="Tasks completed"
      aria-valuetext={`${done} of ${total}`}
    />
  );
}
