"use client";
import { useState, type ReactNode } from "react";
import {
  Autocomplete,
  Combobox,
  Field,
  DateField,
  NumberField,
  Select,
  Stack,
  Textarea,
  TextInput,
} from "@tact-ui/react";
type StateProps = { disabled?: boolean; required?: boolean; onValueChange?: (value: unknown) => void };
const fields: Record<string, (props: StateProps) => ReactNode> = {
  Field: (props) => <TextInput {...props} />,
  TextInput: (props) => <TextInput {...props} clearable placeholder="Title" />,
  Textarea: (props) => <Textarea {...props} rows={2} />,
  DateField: (props) => <DateField {...props} />,
  NumberField: (props) => <NumberField {...props} min={1} />,
  Select: (props) => (
    <Select {...props} placeholder="Select" options={[{ label: "Folio", value: "folio" }]} />
  ),
  Combobox: (props) => <Combobox {...props} items={["Folio", "Ledger"]} />,
  Autocomplete: (props) => <Autocomplete {...props} items={["Folio", "Ledger"]} />,
};

export function FieldStates({ name }: { name: string }) {
  const [empty, setEmpty] = useState(true);
  const input = fields[name];
  return (
    <Stack className="w-full max-w-sm">
      <Field label="Required" error={empty ? "Enter a value to continue." : undefined}>
        {input({ required: true, onValueChange: (value) => setEmpty(!String(value ?? "").trim()) })}
      </Field>
      <Field label="Unavailable">{input({ disabled: true })}</Field>
    </Stack>
  );
}
