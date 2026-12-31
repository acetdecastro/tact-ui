"use client";
import { lockCode, downloadCode, copyCode, toneCode } from "./snippets";
import { useState } from "react";
import { GuideLink } from "./GuideLink";
import {
  Button,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  DuotoneLockIcon,
  Notice,
  Field,
  IconButton,
  type IconSize,
  Inline,
  Label,
  LayeredLockIcon,
  Dialog,
  DialogClose,
  Text,
  LockIcon,
  Select,
  Stack,
  Switch,
} from "@tact-ui/react";
import { tokens } from "@tact-ui/tokens";
import { useCopy } from "./Shared";
import { Code } from "./Code";
import { Book } from "../folio/Book";
import { SaveBook } from "./SaveBook";
import { sections, slug } from "./routes";

const scrollableComponents = [
  "Sidebar",
  "Drawer",
  "Dialog",
  "Select",
  "Menu",
  "Popover",
  "Autocomplete",
  "Table",
  "Textarea",
  "CommandPalette",
];

export function ScrollbarSample() {
  const [contrast, setContrast] = useState(false);
  return (
    <>
      <Inline>
        <Switch id="scroll-contrast" checked={contrast} onCheckedChange={setContrast} />
        <Label htmlFor="scroll-contrast">Increase thumb contrast</Label>
      </Inline>
      <nav
        aria-label="Foundation guides"
        className="guide-results guide-scroll-sample tact-scrollbar"
        data-contrast={contrast || undefined}
      >
        <ul className="guide-scroll-row tact-scrollbar" aria-label="Scrollable components">
          {scrollableComponents.map((name) => (
            <li key={name}>
              <GuideLink href={`/components/${slug(name)}`}>{name}</GuideLink>
            </li>
          ))}
        </ul>
        {sections.Foundations.map((name) => (
          <GuideLink key={name} href={`/docs/${slug(name)}`}>
            {name}
          </GuideLink>
        ))}
      </nav>
    </>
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
  const code = lockCode(size, stroke);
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
      <Code>{downloadCode(motion)}</Code>
      <h2>Semantic tones</h2>
      <p>
        Keep the current destination neutral, even when its icon is a checkmark. Use color to reinforce
        the message. A red trash icon marks a destructive confirmation.
      </p>
      <div className="guide-preview">
        <Stack>
          <Notice tone="success" message="Payment recorded." />
          <Notice tone="warning" message="Changes will be lost on reload." />
          <Notice tone="error" message="Sync failed. Try again." />
        </Stack>
      </div>
      <Code>{toneCode}</Code>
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
      <Code>{copyCode}</Code>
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
export function Motion() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="guide-preview">
      <Stack className="w-full">
        <Inline>
          <SaveBook />
          <Text tone="secondary" size="label">
            Press and selection
          </Text>
        </Inline>
        <Inline>
          <Dialog
            title="Reading session"
            size="sm"
            trigger={<Button variant="secondary">Open dialog</Button>}
            footer={<DialogClose>Done</DialogClose>}
          >
            <Text>Watch the backdrop clear as you close this dialog.</Text>
          </Dialog>
          <Text tone="secondary" size="label">
            Selection in, press out
          </Text>
        </Inline>
        <div className="sample-track">
          <span aria-hidden="true" style={{ left: moved ? "calc(100% - 1.5rem)" : "0" }} />
        </div>
        <Book progress={moved ? 0.9 : 0.1} />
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
