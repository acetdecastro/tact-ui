import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Stack, Text } from "@tact-ui/react";
import { SaveBook } from "./SaveBook";
import { Code } from "./Shared";

export async function FirstComponent() {
  const source = await readFile(join(process.cwd(), "docs/SaveBook.tsx"), "utf8");
  return (
    <Stack>
      <Text as="p" tone="secondary">
        Try the button, then copy it into a React component.
      </Text>
      <div className="guide-preview">
        <SaveBook />
      </div>
      <Code>{source.trim()}</Code>
    </Stack>
  );
}
