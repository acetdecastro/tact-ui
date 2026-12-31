// Source strings shared by the live guides and standalone TypeScript checks.
import type { ProductThemeName } from "@tact-ui/tokens";
import metadata from "../package.json" with { type: "json" };

const cli = `npx --yes github:acetdecastro/tact-ui#cli-v${metadata.version}`;
export const installCommands = {
  react: `${cli} init --skill`,
  swift: `${cli} init --platform swift --skill`,
  skill: `${cli} skill install`,
};

export const productCode = (id: ProductThemeName, appearance: string) =>
  `import "@tact-ui/react/styles.css";
import { TactProvider } from "@tact-ui/react";
import type { ReactNode } from "react";

export function Product({ children }: { children: ReactNode }) {
  return (
    <TactProvider product="${id}" data-tact-theme="${appearance}">
      {children}
    </TactProvider>
  );
}`;

export const installCode = `import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import { Button, Metric, Stack } from "@tact-ui/react";

export default function Example() {
  return (
    <Stack gap="lg">
      <Metric label="Total revenue" value="₱126,000.00" />
      <Button>New invoice</Button>
    </Stack>
  );
}`;

export const layoutCode = `import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en">
    <body>{children}</body>
  </html>;
}`;

export const scrollRegionCode = `"use client";
import "@tact-ui/react/styles.css";
import { scrollbarRef } from "@tact-ui/react";

type Link = { name: string; href: string };

export function Guides({ topics, guides }: { topics: Link[]; guides: Link[] }) {
  const gap = "var(--tact-scrollbar-spacing)";
  return (
    <nav ref={scrollbarRef} className="tact-scrollbar" aria-label="Guides"
      style={{ maxHeight: "14rem", overflowY: "auto", paddingInlineEnd: gap }}>
      <div ref={scrollbarRef} className="tact-scrollbar"
        style={{ display: "flex", gap, overflowX: "auto", paddingBlockEnd: gap }}>
        {topics.map(({ name, href }) => (
          <a key={href} href={href} style={{ whiteSpace: "nowrap" }}>{name}</a>
        ))}
      </div>
      {guides.map(({ name, href }) => (
        <a key={href} href={href} style={{ display: "block" }}>{name}</a>
      ))}
    </nav>
  );
}`;

export const documentScrollbarCode = `"use client";
import { useEffect } from "react";
import { scrollbarRef } from "@tact-ui/react";

export function DocumentScrollbar() {
  useEffect(() => scrollbarRef(document.documentElement), []);
  return null;
}`;

export const lockCode = (
  size: number,
  stroke: number,
) => `import { LockIcon, DuotoneLockIcon, LayeredLockIcon } from "@tact-ui/react";

export function Locks() {
  return (
    <>
      <LockIcon size={${size}} strokeWidth={${stroke}} title="Locked" />
      <DuotoneLockIcon size={${size}} title="Locked" />
      <LayeredLockIcon size={${size}} title="Locked" />
    </>
  );
}`;

export const toneCode = `import { Notice, Stack } from "@tact-ui/react";

export function Feedback() {
  return (
    <Stack>
      <Notice tone="success" message="Payment recorded." />
      <Notice tone="warning" message="Changes will be lost on reload." />
      <Notice tone="error" message="Sync failed. Try again." />
    </Stack>
  );
}`;

export const downloadCode = (motion: boolean) => `import { Button, DownloadIcon } from "@tact-ui/react";

export function Download({ save }: { save: () => void }) {
  return (
    <Button data-kubai-trigger onClick={save}>
      <DownloadIcon${motion ? " motion" : ""} /> Download example
    </Button>
  );
}`;

export const copyCode = `import { CheckIcon, CopyIcon, IconButton, Inline } from "@tact-ui/react";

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
}`;
