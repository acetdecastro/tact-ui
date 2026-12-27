import { Progress } from "@tact-ui/react";
import styles from "./book.module.css";

type BookProps = {
  /** Fraction of the daily reading goal, from zero to one. */
  progress: number;
  large?: boolean;
};

export function Book({ progress, large = false }: BookProps) {
  // Keep both ends of the ribbon tucked inside the curved page block.
  const position = Math.min(0.96, Math.max(0.05, progress));

  return (
    <span className={large ? styles.large : styles.book} aria-hidden="true">
      <span className={styles.ribbon} style={{ left: `${position * 100}%` }} />
    </span>
  );
}

export function ReadingProgress({
  minutes,
  goal,
  className,
}: {
  minutes: number;
  goal: number;
  className?: string;
}) {
  return (
    <Progress
      className={className}
      value={minutes}
      max={goal}
      aria-label="Daily reading"
      aria-valuetext={`${minutes} of ${goal} minutes`}
    >
      <Book progress={minutes / goal} />
    </Progress>
  );
}
