"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "../lib/utils.js";

export interface ProgressProps
  extends Omit<
    React.ComponentProps<typeof ProgressPrimitive.Root>,
    "className" | "min" | "role" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax"
  > {
  /** One segment per unit for integer totals up to sixteen. */
  variant?: "continuous" | "segmented";
  className?: string;
  /** Supply a custom visual in place of the track. */
  children?: React.ReactNode;
}

export function Progress({
  value,
  max = 100,
  variant = "continuous",
  className,
  children,
  ...props
}: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const current = value !== null && Number.isFinite(value) ? value : null;
  const segmented =
    variant === "segmented" && current !== null && Number.isInteger(limit) && limit <= 16;

  return (
    <ProgressPrimitive.Root
      {...props}
      value={current}
      max={limit}
      data-slot="progress"
      data-variant={segmented ? "segmented" : "continuous"}
      className={cn("tact-progress", className)}
    >
      {children ?? (
        <ProgressPrimitive.Track className="tact-progress-track">
          {segmented ? (
            Array.from({ length: limit }, (_, i) => {
              const step = i + 1;
              const fraction = Math.min(1, Math.max(0, current - i));
              return (
                <span key={step} className="tact-progress-step">
                  <span className="tact-progress-indicator" style={{ width: `${fraction * 100}%` }} />
                </span>
              );
            })
          ) : (
            <ProgressPrimitive.Indicator className="tact-progress-indicator" />
          )}
        </ProgressPrimitive.Track>
      )}
    </ProgressPrimitive.Root>
  );
}
