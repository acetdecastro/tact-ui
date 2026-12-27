"use client";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "../lib/utils.js";

export type TextInputProps = Omit<React.ComponentProps<typeof InputPrimitive>, "className"> & {
  className?: string;
};
export function TextInput({ className, ...props }: TextInputProps) {
  return <InputPrimitive data-slot="input" className={cn("tact-input", className)} {...props} />;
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
