import type { ComponentProps } from "react";
import { cn } from "../lib/utils.js";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return <kbd data-slot="kbd" className={cn("tact-kbd", className)} {...props} />;
}

export function KbdGroup({ className, ...props }: ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" className={cn("tact-kbd-group", className)} {...props} />;
}
