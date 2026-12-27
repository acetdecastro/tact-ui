"use client";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { CheckIcon, MinusIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
export type CheckboxProps = Omit<
  React.ComponentProps<typeof CheckboxPrimitive.Root>,
  "className" | "children"
> & { className?: string };
export function Checkbox({ className, indeterminate, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn("tact-checkbox", className)}
      indeterminate={indeterminate}
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        {indeterminate ? <MinusIcon size={16} /> : <CheckIcon size={16} />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
export type SwitchProps = Omit<
  React.ComponentProps<typeof SwitchPrimitive.Root>,
  "className" | "children"
> & { className?: string };
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={cn("tact-switch", className)} {...props}>
      <SwitchPrimitive.Thumb className="tact-thumb" />
    </SwitchPrimitive.Root>
  );
}
