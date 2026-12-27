"use client";

import { Collapsible as Primitive } from "@base-ui/react/collapsible";
import { ChevronRightIcon, type IconProps } from "../icons.js";
import { cn } from "../lib/utils.js";

export interface CollapsibleProps
  extends Pick<Primitive.Root.Props, "open" | "defaultOpen" | "onOpenChange" | "disabled"> {
  trigger: React.ReactElement;
  children: React.ReactNode;
  keepMounted?: boolean;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}

export function Collapsible({ trigger, children, keepMounted, className, ...props }: CollapsibleProps) {
  return (
    <Primitive.Root {...props} className={cn("tact-collapsible", className)}>
      <Primitive.Trigger render={trigger} />
      <Primitive.Panel
        className="tact-collapsible-panel"
        keepMounted={keepMounted}
        // The panel stays mounted during exit. Skip its controls immediately.
        render={(panel, state) => <div {...panel} inert={!state.open} />}
      >
        {children}
      </Primitive.Panel>
    </Primitive.Root>
  );
}

export function CollapsibleIndicator({ className, ref }: Pick<IconProps, "className" | "ref">) {
  return (
    <ChevronRightIcon ref={ref} size={16} className={cn("tact-collapsible-indicator", className)} />
  );
}
