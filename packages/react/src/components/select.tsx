"use client";
import { useId } from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}
export interface SelectGroup {
  label: string;
  options: readonly SelectOption[];
}
export interface SelectProps {
  options: readonly (SelectOption | SelectGroup)[];
  size?: "sm" | "md" | "lg";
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

function Option({ option }: { option: SelectOption }) {
  const descriptionId = useId();
  return (
    <SelectPrimitive.Item
      className="tact-option"
      value={option.value}
      label={option.label}
      disabled={option.disabled}
      aria-label={option.description ? option.label : undefined}
      aria-describedby={option.description ? descriptionId : undefined}
    >
      <div>
        <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
        {option.description && (
          <div className="tact-option-description" id={descriptionId}>
            {option.description}
          </div>
        )}
      </div>
      <SelectPrimitive.ItemIndicator>
        <CheckIcon size={16} />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export function Select({
  options,
  size = "md",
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
      items={options.flatMap((item) => ("options" in item ? item.options : [item]))}
      onValueChange={(value) => {
        if (value != null) onValueChange?.(value);
      }}
    >
      {marker}
      <SelectPrimitive.Trigger
        ref={ref}
        data-size={size}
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
              {options.map((item) =>
                "options" in item ? (
                  <SelectPrimitive.Group key={`group-${item.label}`}>
                    <SelectPrimitive.GroupLabel className="tact-option-heading">
                      {item.label}
                    </SelectPrimitive.GroupLabel>
                    {item.options.map((option) => (
                      <Option key={option.value} option={option} />
                    ))}
                  </SelectPrimitive.Group>
                ) : (
                  <Option key={item.value} option={item} />
                ),
              )}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
