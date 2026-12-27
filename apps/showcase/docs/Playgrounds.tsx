"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Button,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  DuotoneLockIcon,
  Field,
  IconButton,
  type IconSize,
  Inline,
  Label,
  LayeredLockIcon,
  ListRow,
  LockIcon,
  Select,
  Stack,
  Status,
  Switch,
  scrollbarRef,
} from "@tact-ui/react";
import { tokens } from "@tact-ui/tokens";
import { Code, useCopy } from "./Shared";
import { Appearance } from "../components/Appearance";
import { sections, slug } from "./routes";

export function ScrollbarSample() {
  return (
    <nav
      ref={scrollbarRef}
      aria-label="Foundation guides"
      className="guide-results guide-scroll-sample tact-scrollbar"
    >
      {sections.Foundations.map((name) => (
        <Link key={name} href={`/docs/${slug(name)}`}>
          {name}
        </Link>
      ))}
    </nav>
  );
}

const sizes = [16, 20, 24, 32, 48, 64] as const;
const choices = (options: readonly number[]) =>
  options.map((value) => ({ value: String(value), label: String(value) }));
export function Icons() {
  const [size, setSize] = useState<IconSize>(32);
  const [stroke, setStroke] = useState<number>(tokens.light["icon.stroke"]);
  const [motion, setMotion] = useState(false);
  const { copy, copied, failed } = useCopy('import { CopyIcon } from "@tact-ui/react";');
  const code = `import { LockIcon, DuotoneLockIcon, LayeredLockIcon } from "@tact-ui/react";

export function Locks() {
  return (
    <>
      <LockIcon size={${size}} strokeWidth={${stroke}} title="Locked" />
      <DuotoneLockIcon size={${size}} title="Locked" />
      <LayeredLockIcon size={${size}} title="Locked" />
    </>
  );
}`;
  return (
    <>
      <Inline>
        <Field label="Size">
          <Select
            options={choices(sizes)}
            value={String(size)}
            onValueChange={(s) => setSize(Number(s) as IconSize)}
          />
        </Field>
        <Field label="Line stroke">
          <Select
            value={String(stroke)}
            options={choices([1, 1.5, 1.75, 2, 2.5, 3])}
            onValueChange={(s) => setStroke(Number(s))}
          />
        </Field>
      </Inline>
      <div className="icon-grid">
        {(["light", "dark"] as const).map((theme) => (
          <div key={theme} data-tact-theme={theme}>
            <div>
              <LockIcon size={size} strokeWidth={stroke} />
              Line
            </div>
            <div>
              <DuotoneLockIcon size={size} />
              Two-tone
            </div>
            <div>
              <LayeredLockIcon size={size} />
              Layered
            </div>
          </div>
        ))}
      </div>
      <p>
        Use Line for controls and navigation. A two-tone mark can reinforce selection. Save a layered
        illustration for a single empty state or introduction.
      </p>
      <Code>{code}</Code>
      <h2>Interaction</h2>
      <p>
        Enable motion and hover or focus the download action. The button triggers the glyph, so the
        entire target responds. Reduced motion keeps it still.
      </p>
      <div className="guide-preview">
        <Stack gap="lg">
          <Inline>
            <Switch id="icon-motion" checked={motion} onCheckedChange={setMotion} />
            <Label htmlFor="icon-motion">Enable icon motion</Label>
          </Inline>
          <Button
            data-kubai-trigger
            onClick={() => {
              const anchor = document.createElement("a");
              anchor.href = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
              anchor.download = "Locks.tsx";
              anchor.click();
              setTimeout(() => URL.revokeObjectURL(anchor.href), 500);
            }}
          >
            <DownloadIcon motion={motion} />
            Download example
          </Button>
        </Stack>
      </div>
      <Code>{`import { Button, DownloadIcon } from "@tact-ui/react";

export function Download({ save }: { save: () => void }) {
  return (
    <Button data-kubai-trigger onClick={save}>
      <DownloadIcon${motion ? " motion" : ""} /> Download example
    </Button>
  );
}`}</Code>
      <h2>Accessible names</h2>
      <p>
        Keep the button name stable while the checkmark confirms a successful copy. A status message
        announces the result. Give a standalone informative glyph a title.
      </p>
      <Inline>
        <IconButton
          variant="secondary"
          aria-label="Copy icon import"
          onClick={copy}
          alternate={{ when: copied, content: <CheckIcon /> }}
        >
          <CopyIcon />
        </IconButton>
        <span role="status">
          {copied
            ? "Import copied"
            : failed
              ? "Clipboard unavailable. Copy the import from the code sample."
              : "Copy icon import"}
        </span>
      </Inline>
      <Code>{`import { CheckIcon, CopyIcon, IconButton, Inline } from "@tact-ui/react";

export function CopyImport({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <Inline>
      <IconButton
        variant="secondary"
        aria-label="Copy icon import"
        onClick={onCopy}
        alternate={{ when: copied, content: <CheckIcon /> }}
      >
        <CopyIcon />
      </IconButton>
      <span role="status">{copied ? "Import copied" : "Copy icon import"}</span>
    </Inline>
  );
}`}</Code>
      <h2>Registry updates</h2>
      <p>
        Inspect generated imports, including dismiss and disclosure icons. Match the action to an
        installed Kubai export, add it to the adapter in <code>packages/react/src/icons.tsx</code> and
        remove conflicting SVG sizing classes. Run <code>npm run icons:check</code> and verify both
        themes and the keyboard path.
      </p>
    </>
  );
}
export function Themes() {
  const [compact, setCompact] = useState(false);
  return (
    <>
      <Appearance />
      <div className="my-6">
        <Inline>
          <Switch id="density" checked={compact} onCheckedChange={setCompact} />
          <Label htmlFor="density">Compact rows</Label>
        </Inline>
      </div>
      <div data-tact-density={compact ? "compact" : "comfortable"}>
        <ListRow
          title="Forma Studio"
          description="INV-1048"
          trailing={<Status tone="success">Paid</Status>}
        />
        <ListRow
          title="Isla Coffee"
          description="INV-1047"
          trailing={<Status tone="warning">Pending</Status>}
        />
      </div>
    </>
  );
}
export function Motion() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="guide-preview">
      <Stack className="w-full">
        <div className="sample-track">
          <span aria-hidden="true" style={{ left: moved ? "calc(100% - 1.5rem)" : "0" }} />
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setMoved(!moved)}
          alternate={{ when: moved, content: "Move left" }}
        >
          Move right
        </Button>
      </Stack>
    </div>
  );
}
