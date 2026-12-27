"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "../lib/utils.js";

export interface Choice {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface ChoiceProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}

export interface SegmentedControlProps extends ChoiceProps {
  options: readonly Choice[];
  name?: string;
  form?: string;
  size?: "sm" | "md" | "lg";
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
}

export function SegmentedControl({ options, size = "md", className, ...props }: SegmentedControlProps) {
  return (
    <RadioGroup<string> {...props} className={cn("tact-segments", className)}>
      {options.map(({ value, label, icon, disabled }) => (
        <Radio.Root
          key={value}
          className="tact-button tact-segment"
          data-size={size}
          data-variant="ghost"
          value={value}
          disabled={disabled}
        >
          {icon}
          {label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

export interface TabsProps extends ChoiceProps {
  items: readonly (Choice & { content: React.ReactNode })[];
  activateOnFocus?: boolean;
  keepMounted?: boolean;
}

export function Tabs({
  items,
  defaultValue = items.find((item) => !item.disabled)?.value,
  activateOnFocus = true,
  keepMounted,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  onValueChange,
  ...props
}: TabsProps) {
  return (
    <TabsPrimitive.Root
      className={cn("tact-tabs", className)}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (next != null) onValueChange?.(next);
      }}
      {...props}
    >
      <TabsPrimitive.List
        className="tact-tabs-list"
        aria-label={label}
        aria-labelledby={labelledBy}
        activateOnFocus={activateOnFocus}
      >
        {items.map((item) => (
          <TabsPrimitive.Tab
            key={item.value}
            className="tact-button tact-tab"
            data-variant="ghost"
            value={item.value}
            disabled={item.disabled}
          >
            {item.icon}
            {item.label}
          </TabsPrimitive.Tab>
        ))}
        <TabsPrimitive.Indicator className="tact-tab-indicator" />
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Panel
          key={item.value}
          value={item.value}
          keepMounted={keepMounted}
          className="tact-tab-panel"
        >
          {item.content}
        </TabsPrimitive.Panel>
      ))}
    </TabsPrimitive.Root>
  );
}
