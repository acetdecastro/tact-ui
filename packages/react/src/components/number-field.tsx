"use client";

import { NumberField as NumberPrimitive } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "../icons.js";
import { cn } from "../lib/utils.js";

export type NumberFieldProps = Pick<
  NumberPrimitive.Root.Props,
  | "value"
  | "onValueChange"
  | "onValueCommitted"
  | "min"
  | "max"
  | "step"
  | "smallStep"
  | "largeStep"
  | "allowOutOfRange"
  | "snapOnStep"
  | "locale"
  | "format"
  | "disabled"
  | "readOnly"
  | "required"
  | "form"
  | "name"
  | "id"
> &
  Pick<
    NumberPrimitive.Input.Props,
    "aria-label" | "aria-labelledby" | "aria-describedby" | "placeholder" | "inputMode" | "ref"
  > & {
    defaultValue?: number | null;
    className?: string;
    decrementLabel?: string;
    incrementLabel?: string;
  };

export function NumberField({
  className,
  defaultValue,
  decrementLabel = "Decrease value",
  incrementLabel = "Increase value",
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  inputMode,
  placeholder,
  ref,
  ...props
}: NumberFieldProps) {
  return (
    <NumberPrimitive.Root
      className={cn("tact-number", className)}
      defaultValue={defaultValue ?? undefined}
      {...props}
    >
      <NumberPrimitive.Group className="tact-input-wrap tact-stepper">
        <NumberPrimitive.Decrement className="tact-step" aria-label={decrementLabel}>
          <MinusIcon size={16} />
        </NumberPrimitive.Decrement>
        <NumberPrimitive.Input
          ref={ref}
          className="tact-input"
          aria-label={label}
          {...(labelledBy && { "aria-labelledby": labelledBy })}
          aria-describedby={describedBy}
          {...(inputMode && { inputMode })}
          placeholder={placeholder}
        />
        <NumberPrimitive.Increment className="tact-step" aria-label={incrementLabel}>
          <PlusIcon size={16} />
        </NumberPrimitive.Increment>
      </NumberPrimitive.Group>
    </NumberPrimitive.Root>
  );
}
