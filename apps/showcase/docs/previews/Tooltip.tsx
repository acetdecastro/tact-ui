"use client";
import { IconButton, Inline, PlusIcon, RotateCcwIcon, Tooltip, TooltipProvider } from "@tact-ui/react";
import { useState } from "react";

export function TooltipExample() {
  const [count, setCount] = useState(0);
  return (
    <TooltipProvider delay={400} timeout={500}>
      <Inline gap="sm">
        <output>{count} min</output>
        <Tooltip content="Log time for today">
          <IconButton aria-label="Add 5 minutes" onClick={() => setCount(count + 5)}>
            <PlusIcon />
          </IconButton>
        </Tooltip>
        <Tooltip content="Return to zero" side="right" sideOffset={8}>
          <IconButton aria-label="Reset minutes" onClick={() => setCount(0)}>
            <RotateCcwIcon />
          </IconButton>
        </Tooltip>
      </Inline>
    </TooltipProvider>
  );
}
