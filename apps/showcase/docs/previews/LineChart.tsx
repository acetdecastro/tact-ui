"use client";
import { LineChart } from "@tact-ui/react";

export function LineChartExample() {
  return (
    <div style={{ width: "min(100%, 24rem)" }}>
      <LineChart
        label="Hours by month"
        points={[
          { label: "Jan", value: 14 },
          { label: "Feb", value: 9 },
          { label: "Mar", value: 21 },
          { label: "Apr", value: 18 },
        ]}
      />
    </div>
  );
}
