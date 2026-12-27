"use client";
import { useState, type CSSProperties } from "react";
import {
  Button,
  Dialog,
  DialogClose,
  Field,
  Heading,
  IconButton,
  Inline,
  ListRow,
  Metric,
  PlusIcon,
  RotateCcwIcon,
  SegmentedControl,
  Stack,
  Status,
  Tabs,
  Text,
  TextInput,
} from "@tact-ui/react";
import { Book } from "../folio/Book";
import { initial } from "../folio/reading";
import { invoices, pesos, statusOf } from "../ledger/data";
import { Code } from "./Shared";
import { accentPair } from "./accent";

function ProductControls() {
  const [name, setName] = useState("Reading list");
  return (
    <Stack>
      <Field label="List name">
        <TextInput value={name} onValueChange={setName} clearable maxLength={48} />
      </Field>
      <Inline gap="sm">
        <Dialog
          title="List preview"
          size="sm"
          trigger={<Button disabled={!name.trim()}>Preview list</Button>}
          footer={<DialogClose variant="primary">Done</DialogClose>}
        >
          <ListRow title={name} description="No books yet" />
        </Dialog>
        <Button variant="secondary" onClick={() => setName("")} disabled={!name}>
          Clear
        </Button>
      </Inline>
    </Stack>
  );
}
function FolioSample() {
  const [minutes, setMinutes] = useState(10);
  return (
    <Stack gap="lg">
      <Metric label={`Today · ${initial.goal} min goal`} value={<output>{minutes} min</output>} />
      <Book progress={minutes / initial.goal} />
      <Inline>
        <Button onClick={() => setMinutes(minutes + 5)}>
          <PlusIcon />
          Log 5 min
        </Button>
        <Button variant="secondary" onClick={() => setMinutes(10)} disabled={minutes === 10}>
          Reset
        </Button>
      </Inline>
    </Stack>
  );
}
const invoice = invoices.find((item) => !item.paid) ?? invoices[0];
function LedgerSample() {
  const [paid, setPaid] = useState(false);
  return (
    <Stack>
      <Metric label="Outstanding" value={<output>{pesos(paid ? 0 : invoice.amount)}</output>} />
      <ListRow
        title={invoice.customer}
        description={invoice.id}
        trailing={
          <Status tone={paid ? "success" : "warning"}>{paid ? "Paid" : statusOf(invoice)}</Status>
        }
      />
      <Inline>
        <Button
          variant={paid ? "secondary" : "primary"}
          onClick={() => setPaid(!paid)}
          alternate={{ when: paid, content: "Undo payment" }}
        >
          Mark as paid
        </Button>
      </Inline>
    </Stack>
  );
}
const defaultAccent = "#244634";
const options = (...values: string[]) =>
  values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

export function Customizer() {
  const [accent, setAccent] = useState(defaultAccent);
  const [radius, setRadius] = useState("round");
  const [density, setDensity] = useState("comfortable");
  const [theme, setTheme] = useState("light");
  const { background, foreground, contrast } = accentPair(accent, theme === "dark");
  const corners =
    radius === "crisp"
      ? {
          "--tact-radius-sm": ".25rem",
          "--tact-radius-md": ".375rem",
          "--tact-radius-lg": ".5rem",
          "--tact-radius-xl": ".75rem",
          "--tact-radius-full": ".375rem",
        }
      : {};
  const style = {
    color: "var(--tact-color-text-primary)",
    background: "var(--tact-color-canvas)",
    "--tact-color-action-primary-background": background,
    "--tact-color-action-primary-foreground": foreground,
    ...corners,
  };
  const css = `/* <section class="journal" data-tact-theme="${theme}" data-tact-density="${density}"> */
.journal[data-tact-theme="${theme}"] {
  color-scheme: ${theme};
${Object.entries(style)
  .map(([key, value]) => `  ${key}: ${value};`)
  .join("\n")}
}`;
  return (
    <>
      <div className="guide-preview-tools" id="customizer" tabIndex={-1}>
        <Heading>Theme customizer</Heading>
        <IconButton
          aria-label="Reset theme"
          title="Reset theme"
          size="sm"
          onClick={() => {
            setAccent(defaultAccent);
            setRadius("round");
            setTheme("light");
            setDensity("comfortable");
          }}
        >
          <RotateCcwIcon size={16} />
        </IconButton>
      </div>
      <div className="theme-controls">
        <label>
          Accent
          <span>
            <input
              type="color"
              aria-label="Accent"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
            />
            {accent}
          </span>
        </label>
        <fieldset>
          <legend>Corners</legend>
          <SegmentedControl
            aria-label="Corners"
            size="sm"
            value={radius}
            options={options("round", "crisp")}
            onValueChange={setRadius}
          />
        </fieldset>
        <fieldset>
          <legend>Density</legend>
          <SegmentedControl
            aria-label="Density"
            size="sm"
            value={density}
            options={options("comfortable", "compact")}
            onValueChange={setDensity}
          />
        </fieldset>
        <fieldset>
          <legend>Appearance</legend>
          <SegmentedControl
            aria-label="Preview theme"
            size="sm"
            value={theme}
            options={options("light", "dark")}
            onValueChange={setTheme}
          />
        </fieldset>
      </div>
      <div
        className="guide-preview theme-sample"
        data-tact-theme={theme}
        data-tact-density={density}
        style={{ ...style, colorScheme: theme } as CSSProperties}
      >
        <Tabs
          aria-label="Preview product"
          keepMounted
          items={[
            { value: "controls", label: "Controls", content: <ProductControls /> },
            { value: "folio", label: "Folio", content: <FolioSample /> },
            { value: "ledger", label: "Ledger", content: <LedgerSample /> },
          ]}
        />
      </div>
      <Text as="p" tone="secondary" size="label">
        {background === accent ? "Primary action" : "Adjusted accent"} <strong>{background}</strong> ·{" "}
        {contrast.toFixed(1)}:1 minimum text contrast across rest and hover.
      </Text>
      <p>
        Copy the rule after the library styles and use the attributes in the comment on your container.
        The samples keep their own data.
      </p>
      <Code label="Copy theme CSS">{css}</Code>
      <h2>Scope a theme</h2>
    </>
  );
}
