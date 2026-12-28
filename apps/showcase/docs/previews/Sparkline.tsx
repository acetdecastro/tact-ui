"use client";
import { Sparkline } from "@tact-ui/react";

export function SparklineExample() {
  return (
    <Sparkline label="Five sessions, 10, 20, 12, 23 and 15 minutes" values={[10, 20, 12, 23, 15]} />
  );
}
