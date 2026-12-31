"use client";
import { Suspense, useCallback, useState, type ReactNode } from "react";
import {
  Button,
  type ButtonProps,
  Checkbox,
  Heading,
  IconButton,
  Inline,
  Menu,
  MonitorIcon,
  MoonIcon,
  PlusIcon,
  RotateCcwIcon,
  SegmentedControl,
  Select,
  Stack,
  SunIcon,
  Switch,
  Text,
} from "@tact-ui/react";
import dynamic from "next/dynamic";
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

const FieldStates = dynamic(() => import("./FieldStates").then((m) => m.FieldStates));
const fieldNames = [
  "Field",
  "TextInput",
  "Textarea",
  "DateField",
  "NumberField",
  "Select",
  "Combobox",
  "Autocomplete",
];
function stateExamples(name: string) {
  if (name === "Button" || name === "IconButton") return <ActionStates icon={name === "IconButton"} />;
  if (fieldNames.includes(name)) return <FieldStates name={name} />;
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

// The server-rendered controls are visible before the lazy example hydrates.
function markReady(node: HTMLDivElement | null) {
  if (node) node.dataset.ready = "true";
}

function CompareStates({ children }: { children: ReactNode }) {
  // A closed details element still renders its children. Wait for the first
  // expansion, then keep the comparison mounted so drafts survive a collapse.
  const [visited, setVisited] = useState(false);
  // The native summary can be opened before React attaches the toggle handler.
  const checkOpen = useCallback((element: HTMLDetailsElement | null) => {
    if (element?.open) setVisited(true);
  }, []);
  return (
    <details
      className="guide-states"
      ref={checkOpen}
      onToggle={(event) => checkOpen(event.currentTarget)}
    >
      <summary>Compare states</summary>
      <noscript>Enable JavaScript to compare interactive states.</noscript>
      {visited && (
        <Suspense fallback={<span role="status">Loading comparison…</span>}>{children}</Suspense>
      )}
    </details>
  );
}

export function Preview({ name, heading }: { name: string; heading?: ReactNode }) {
  const [theme, setTheme] = useState(themes[0]);
  const [compact, setCompact] = useState(false);
  const [key, reset] = useState(0);
  const Example = components[name];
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
      <div ref={markReady} className="guide-preview" {...scope}>
        <Example key={name + key} />
      </div>
      {states && !heading && (
        <CompareStates>
          <div {...scope} key={name + key}>
            {states}
          </div>
        </CompareStates>
      )}
    </>
  );
}
