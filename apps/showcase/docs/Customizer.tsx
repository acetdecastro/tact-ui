"use client";
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CheckIcon,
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
  TactProvider,
  type TactCorners,
} from "@tact-ui/react";
import { useEffect, useId, useState } from "react";
import { CornerControl } from "../components/Appearance";
import { ReadingProgress } from "../folio/Book";
import { initial } from "../folio/reading";
import { invoices, pesos, statusOf } from "../ledger/data";
import { createWorkspace, filterTasks, progress } from "../relay/model";
import { TaskProgress } from "../relay/TaskProgress";
import { themePreset } from "./accent";
import { Code } from "./Code";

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
      <ReadingProgress minutes={minutes} goal={initial.goal} />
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
const workspace = createWorkspace({ name: "Alex Reyes", workspace: "Forma Studio" });
const project = workspace.projects[0];
const task = filterTasks(workspace, { project: project.id, status: "open" })[0];
const counts = progress(workspace, project.id);

function RelaySample() {
  const [complete, setComplete] = useState(false);
  const titleId = useId();
  const done = counts.done + Number(complete);
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>{project.name}</h3>
        </CardTitle>
        <Text size="label" tone="secondary">
          {done} of {counts.total}
        </Text>
      </CardHeader>
      <CardContent>
        <Stack gap="sm">
          <TaskProgress done={done} total={counts.total} />
          <Text as="p" id={titleId}>
            {task.title}
          </Text>
        </Stack>
      </CardContent>
      <CardFooter>
        <Button
          aria-label="Complete task"
          aria-describedby={titleId}
          aria-pressed={complete}
          onClick={() => setComplete(!complete)}
          alternate={{
            when: complete,
            content: (
              <>
                <CheckIcon /> Complete
              </>
            ),
          }}
        >
          Complete task
        </Button>
      </CardFooter>
    </Card>
  );
}

const defaultAccent = "#244634";
const options = (...values: string[]) =>
  values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

export function Customizer() {
  // A native color picker can accept changes before React can record them.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [accent, setAccent] = useState(defaultAccent);
  const [radius, setRadius] = useState<TactCorners>("round");
  const [density, setDensity] = useState("comfortable");
  const [theme, setTheme] = useState("light");
  const { light, dark, css } = themePreset(accent, radius, density);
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
              disabled={!ready}
              aria-label="Accent"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
            />
            {accent}
          </span>
        </label>
        <CornerControl value={radius} onChange={setRadius} />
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
            options={options("light", "dark", "system")}
            onValueChange={setTheme}
          />
        </fieldset>
      </div>
      <style>{css}</style>
      <TactProvider
        corners={radius}
        className="guide-preview theme-sample journal"
        data-tact-theme={theme}
        data-tact-density={density}
      >
        <Tabs
          aria-label="Preview product"
          keepMounted
          items={[
            { value: "controls", label: "Controls", content: <ProductControls /> },
            { value: "folio", label: "Folio", content: <FolioSample /> },
            { value: "ledger", label: "Ledger", content: <LedgerSample /> },
            { value: "relay", label: "Relay", content: <RelaySample /> },
          ]}
        />
      </TactProvider>
      <Text as="p" tone="secondary" size="label">
        Light <strong>{light.background}</strong> ({light.contrast.toFixed(1)}:1) · Dark{" "}
        <strong>{dark.background}</strong> ({dark.contrast.toFixed(1)}:1). Each accent is adjusted as
        needed to keep button text legible at rest and on hover.
      </Text>
      <p>
        Paste the CSS after the library styles and use the sample markup on your container. The export
        includes both appearances. Set <code>data-tact-theme</code> to <code>system</code> to follow the
        device, or choose <code>light</code> or <code>dark</code>.
      </p>
      <Code language="css" label="Copy theme CSS">{css}</Code>
      <h2>Scope corners</h2>
      <p>
        Set <code>data-tact-corners</code> on the page or use a provider for one section.
        The provider renders a div. Omit the preset to inherit the surrounding corners.
        The preview above stays independent of your display settings.
      </p>
      <Code label="Copy corner example">{`import { Button, TactProvider } from "@tact-ui/react"

export function Example() {
  return (
    <TactProvider corners="${radius}">
      <Button>Save changes</Button>
    </TactProvider>
  )
}`}</Code>
      <h2>Scope a theme</h2>
    </>
  );
}
