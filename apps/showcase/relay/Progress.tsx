import "./progress.css";

// Keep individual steps legible. Larger projects use one continuous bar.
export function Progress({ done, total }: { done: number; total: number }) {
  if (!total) return null;
  const steps = total <= 16 ? total : 1;
  return (
    <div
      className="relay-progress"
      role="progressbar"
      aria-label="Tasks completed"
      aria-valuenow={done}
      aria-valuemax={total}
      aria-valuetext={`${done} of ${total}`}
    >
      {Array.from({ length: steps }, (_, i) => i + 1).map((step) => (
        <span key={step}>
          <span style={{ transform: `scaleX(${steps === 1 ? done / total : Number(step <= done)})` }} />
        </span>
      ))}
    </div>
  );
}
