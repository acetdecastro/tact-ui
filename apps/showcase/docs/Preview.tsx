"use client";
import { useState, type ReactNode } from "react";
import {
  Autocomplete,
  Button,
  type ButtonProps,
  Checkbox,
  Combobox,
  Field,
  Heading,
  IconButton,
  Inline,
  Menu,
  MonitorIcon,
  MoonIcon,
  DateField,
  NumberField,
  PlusIcon,
  RotateCcwIcon,
  SegmentedControl,
  Select,
  Stack,
  SunIcon,
  Switch,
  Text,
  Textarea,
  TextInput,
} from "@tact-ui/react";
import { components } from "./Components";

const themes = [
  { label: "Match site", value: undefined, Icon: MonitorIcon },
  { label: "Light", value: "light", Icon: SunIcon },
  { label: "Dark", value: "dark", Icon: MoonIcon },
];

function ActionStates({ icon }: { icon: boolean }) {
  const [variant, setVariant] = useState<ButtonProps["variant"]>("primary");
  const [size, setSize] = useState<ButtonProps["size"]>("md");
  const [count, setCount] = useState(0);
  return (
    <Stack>
      <Inline gap="sm">
        <Select
          aria-label="Button variant"
          size="sm"
          value={variant}
          options={["primary", "secondary", "ghost", "destructive"].map((value) => ({
            value,
            label: value,
          }))}
          onValueChange={(value) => setVariant(value as ButtonProps["variant"])}
        />
        <SegmentedControl
          aria-label="Button size"
          size="sm"
          value={size}
          options={["sm", "md", "lg"].map((value) => ({ value, label: value }))}
          onValueChange={(value) => setSize(value as ButtonProps["size"])}
        />
      </Inline>
      <Inline>
        {["Ready", "Loading", "Disabled"].map((state) => {
          const props = {
            variant,
            size,
            loading: state === "Loading",
            disabled: state === "Disabled",
            onClick: () => setCount((n) => n + 1),
          };
          return (
            <Stack key={state} gap="sm">
              <Text size="label" tone="secondary">
                {state}
              </Text>
              <Inline>
                {icon ? (
                  <IconButton aria-label={`Add · ${state}`} {...props}>
                    <PlusIcon />
                  </IconButton>
                ) : (
                  <Button {...props}>Add</Button>
                )}
              </Inline>
            </Stack>
          );
        })}
      </Inline>
      <output>Added {count}</output>
    </Stack>
  );
}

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

function FieldStates({ name }: { name: string }) {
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

function stateExamples(name: string) {
  if (name === "Button" || name === "IconButton") return <ActionStates icon={name === "IconButton"} />;
  if (fields[name]) return <FieldStates name={name} />;
  if (name === "Checkbox" || name === "Switch") {
    const Control = name === "Checkbox" ? Checkbox : Switch;
    return (
      <Stack>
        {name === "Checkbox" && (
          <Inline>
            <Checkbox aria-label="Mixed" indeterminate />
            Mixed
          </Inline>
        )}
        <Inline>
          <Control aria-label="On" defaultChecked disabled />
          Disabled on
        </Inline>
        <Inline>
          <Control aria-label="Off" disabled />
          Disabled off
        </Inline>
      </Stack>
    );
  }
  return null;
}

export function Preview({ name, heading }: { name: string; heading?: ReactNode }) {
  const [theme, setTheme] = useState(themes[0]);
  const [compact, setCompact] = useState(false);
  const [key, reset] = useState(0);
  const { Preview: Example } = components[name];
  const states = stateExamples(name);
  const scope = {
    "data-tact-theme": theme.value,
    "data-tact-density": compact ? "compact" : "comfortable",
  };
  return (
    <>
      <div className="guide-preview-tools">
        {heading ?? <Heading>Preview</Heading>}
        <div className="guide-preview-actions">
          <Button size="sm" variant="ghost" aria-pressed={compact} onClick={() => setCompact(!compact)}>
            Compact
          </Button>
          <Menu
            trigger={
              <IconButton
                size="sm"
                aria-label={`Preview appearance · ${theme.label}`}
                title="Preview appearance"
              >
                <theme.Icon size={16} />
              </IconButton>
            }
            items={themes.map((option) => ({
              icon: <option.Icon size={16} />,
              label: option.label,
              onClick: () => setTheme(option),
            }))}
          />
          <IconButton
            size="sm"
            aria-label="Reset example"
            title="Reset example"
            onClick={() => reset(key + 1)}
          >
            <RotateCcwIcon size={16} />
          </IconButton>
        </div>
      </div>
      <div className="guide-preview" {...scope}>
        <Example key={name + key} />
      </div>
      {states && !heading && (
        <details className="guide-states">
          <summary>Compare states</summary>
          <div {...scope} key={name + key}>
            {states}
          </div>
        </details>
      )}
    </>
  );
}
