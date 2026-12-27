"use client";

import { Autocomplete as Suggestion } from "@base-ui/react/autocomplete";
import { Combobox as Picker } from "@base-ui/react/combobox";
import { useId, useMemo } from "react";
import { CheckIcon, ChevronDownIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
import { cn } from "../lib/utils.js";
import type { SelectOption } from "./select.js";

type SearchProps<Item> = Pick<
  Picker.Input.Props,
  | "aria-label"
  | "aria-labelledby"
  | "aria-describedby"
  | "ref"
  | "onFocus"
  | "onBlur"
  | "onKeyDown"
  | "placeholder"
  | "inputMode"
  | "maxLength"
  | "autoComplete"
  | "autoFocus"
> & {
  items: readonly Item[];
  id?: string;
  name?: string;
  form?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  className?: string;
};

export interface AutocompleteProps extends SearchProps<string> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  openOnInputClick?: boolean;
}

export interface ComboboxProps extends SearchProps<string | SelectOption> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  emptyMessage?: string;
  triggerLabel?: string;
}

function Option({ option }: { option: SelectOption }) {
  const descriptionId = useId();
  return (
    <Picker.Item
      value={option.value}
      disabled={option.disabled}
      aria-label={option.description ? option.label : undefined}
      aria-describedby={option.description ? descriptionId : undefined}
      className="tact-option"
    >
      <div>
        {option.label}
        {option.description && (
          <div className="tact-option-description" id={descriptionId}>
            {option.description}
          </div>
        )}
      </div>
      <Picker.ItemIndicator>
        <CheckIcon size={16} />
      </Picker.ItemIndicator>
    </Picker.Item>
  );
}

// Base UI uses the same list and positioning primitives for both kinds of entry.
function Suggestions({ emptyMessage }: { emptyMessage?: string }) {
  const { marker, container } = usePortalScope();
  return (
    <>
      {marker}
      <Picker.Portal container={container}>
        <Picker.Positioner className="tact-float" align="start" sideOffset={6}>
          <Picker.Popup
            ref={scrollbarRef}
            className={cn(
              "tact-popup tact-scrollbar tact-suggestions",
              !emptyMessage && "tact-free-entry",
            )}
          >
            {emptyMessage && <Picker.Empty className="tact-no-matches">{emptyMessage}</Picker.Empty>}
            <Picker.List>
              {(item: string | SelectOption) =>
                typeof item === "string" ? (
                  <Picker.Item key={item} value={item} className="tact-option">
                    {item}
                  </Picker.Item>
                ) : (
                  <Option key={item.value} option={item} />
                )
              }
            </Picker.List>
          </Picker.Popup>
        </Picker.Positioner>
      </Picker.Portal>
    </>
  );
}

export function Autocomplete({
  items,
  value,
  defaultValue,
  onValueChange,
  openOnInputClick = true,
  id,
  name,
  form,
  disabled,
  readOnly,
  required,
  className,
  ...input
}: AutocompleteProps) {
  return (
    <Suggestion.Root<string>
      items={items}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      openOnInputClick={openOnInputClick}
      id={id}
      name={name}
      form={form}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      <Suggestion.Input className={cn("tact-input", className)} {...input} />
      <Suggestions />
    </Suggestion.Root>
  );
}

export function Combobox({
  items,
  value,
  defaultValue,
  onValueChange,
  id,
  name,
  form,
  disabled,
  readOnly,
  required,
  className,
  triggerLabel = "Show options",
  emptyMessage = "No matches. Try another search.",
  ...input
}: ComboboxProps) {
  const choices = useMemo(
    () =>
      Picker.createItems(
        items.map((item) => (typeof item === "string" ? { value: item, label: item } : item)),
        { getValue: (item) => item.value, getLabel: (item) => item.label },
      ),
    [items],
  );
  return (
    <Picker.Root<string, false, SelectOption>
      items={choices}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      id={id}
      name={name}
      form={form}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      <Picker.InputGroup className="tact-input-wrap">
        <Picker.Input className={cn("tact-input", className)} {...input} />
        <Picker.Trigger className="tact-step" aria-label={triggerLabel} aria-labelledby={undefined}>
          <ChevronDownIcon size={16} />
        </Picker.Trigger>
      </Picker.InputGroup>
      <Suggestions emptyMessage={emptyMessage} />
    </Picker.Root>
  );
}
