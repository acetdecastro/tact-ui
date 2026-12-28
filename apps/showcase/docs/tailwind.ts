// Shared with the standalone type checks and the packed consumer builds.
export const nativeCSS = `@import "tailwindcss";
@import "@tact-ui/react/styles.css";`;
export const bridgeCSS = `${nativeCSS}
@import "@tact-ui/tokens/theme.css";`;

export const cards = [
  { name: "Default", classes: "" },
  { name: "Native", classes: "rounded-lg p-6" },
  { name: "Tokens", classes: "rounded-tact-surface bg-tact-surface-subtle p-tact-6" },
];

export function cardCode(classes: string) {
  return `import { Card, Heading, Inline, Switch } from "@tact-ui/react";

export function Digest() {
  return (
    <Card${classes ? ` className="${classes}"` : ""}>
      <Heading>Weekly digest</Heading>
      <Inline gap="sm">
        <Switch aria-label="Email me" defaultChecked />
        Email me
      </Inline>
    </Card>
  );
}`;
}

export const profileCode = `import { Button, TextInput } from "@tact-ui/react";

export function Profile() {
  return (
    <form className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <TextInput aria-label="Display name" name="name" placeholder="Display name" />
      <Button type="submit" className="w-full sm:w-auto">Save</Button>
    </form>
  );
}`;

export const variableClasses =
  "rounded-[var(--tact-radius-surface)] bg-[color:var(--tact-color-surface-subtle)] p-[var(--tact-space-6)]";
