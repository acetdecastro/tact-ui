"use client";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
export interface SelectProps {
  options: readonly { value: string; label: string; disabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  icon?: React.ReactNode;
  placeholder?: string;
  className?: string;
  ref?: React.Ref<HTMLButtonElement>;
}
export function Select({
  options,
  icon,
  placeholder = "Select…",
  className,
  onValueChange,
  ref,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...props
}: SelectProps) {
  const { marker, container } = usePortalScope();
  return (
    <SelectPrimitive.Root<string>
      {...props}
      items={options}
      onValueChange={(value) => {
        if (value != null) onValueChange?.(value);
      }}
    >
      {marker}
      <SelectPrimitive.Trigger
        ref={ref}
        aria-label={label}
        aria-labelledby={labelledBy}
        className={cn("tact-select", className)}
      >
        {icon}
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDownIcon size={16} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal container={container}>
        <SelectPrimitive.Positioner
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
          className="tact-float"
        >
          <SelectPrimitive.Popup ref={scrollbarRef} className="tact-popup tact-scrollbar">
            <SelectPrimitive.List>
              {options.map((option) => (
                <SelectPrimitive.Item
                  className="tact-option"
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <CheckIcon size={16} />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
