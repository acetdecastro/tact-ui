"use client";
import { scrollbarRef } from "../lib/scrollbar.js";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { XIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import { IconButton } from "./button.js";

export type TextInputProps = Omit<React.ComponentProps<typeof InputPrimitive>, "className"> & {
  className?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  /** Show an in-field clear action on editable text and search inputs. */
  clearable?: boolean;
  clearLabel?: string;
};

function clearText(event: React.MouseEvent<HTMLElement>) {
  const input = event.currentTarget.parentElement?.querySelector<HTMLInputElement>(":scope > input");
  if (!input || input.disabled || input.readOnly) return;
  input.focus();
  // Send the same input event through Base UI and React as a keyboard deletion.
  input.setRangeText("", 0, input.value.length);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

export function TextInput({
  className,
  leading,
  trailing,
  clearable,
  clearLabel = "Clear input",
  placeholder,
  ...props
}: TextInputProps) {
  const clear =
    clearable &&
    !props.readOnly &&
    !props.disabled &&
    ["text", "search", "url", "tel", "password"].includes(props.type ?? "text");
  const input = (
    <InputPrimitive
      data-slot="input"
      className={cn("tact-input", className)}
      placeholder={clear ? placeholder || " " : placeholder}
      {...props}
    />
  );
  if (leading == null && trailing == null && !clear) return input;
  return (
    <div className="tact-input-wrap">
      {leading != null && <span className="tact-input-leading">{leading}</span>}
      {input}
      {clear && (
        <IconButton className="tact-input-clear" size="sm" aria-label={clearLabel} onClick={clearText}>
          <XIcon size={16} />
        </IconButton>
      )}
      {trailing != null && <span className="tact-input-trailing">{trailing}</span>}
    </div>
  );
}

export type TextareaProps = React.ComponentProps<"textarea"> & {
  onValueChange?: FieldPrimitive.Control.Props["onValueChange"];
};

export function Textarea({
  className,
  value,
  defaultValue,
  id,
  name,
  disabled,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  onValueChange,
  rows = 4,
  ...props
}: TextareaProps) {
  return (
    <FieldPrimitive.Control
      ref={scrollbarRef}
      data-slot="textarea"
      className={cn("tact-input tact-textarea tact-scrollbar", className)}
      id={id}
      name={name}
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      render={<textarea rows={rows} {...props} />}
    />
  );
}
export type FieldProps = Omit<React.ComponentProps<typeof FieldPrimitive.Root>, "className"> & {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
};
export function Field({ label, hint, error, children, className, invalid, ...props }: FieldProps) {
  return (
    <FieldPrimitive.Root
      {...props}
      className={cn("tact-field", className)}
      invalid={error ? true : invalid}
    >
      <FieldPrimitive.Label className="tact-label">{label}</FieldPrimitive.Label>
      {children}
      {hint && <FieldPrimitive.Description className="tact-hint">{hint}</FieldPrimitive.Description>}
      {error && (
        <FieldPrimitive.Error match role="alert" className="tact-error">
          {error}
        </FieldPrimitive.Error>
      )}
    </FieldPrimitive.Root>
  );
}
