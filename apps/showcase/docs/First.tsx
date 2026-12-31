import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ChevronRightIcon, Stack, Text } from "@tact-ui/react";
import { SaveBook } from "./SaveBook";
import { Code } from "./Code";

export async function FirstComponent({ compact = false }: { compact?: boolean }) {
  const source = await readFile(join(process.cwd(), "docs/SaveBook.tsx"), "utf8");
  const code = <Code>{source.trim()}</Code>;
  return (
    <Stack>
      <Text as="p" tone="secondary">
        Try the button, then copy it into a React component.
      </Text>
      <div className="guide-preview">
        <SaveBook />
      </div>
      {compact ? (
        <details>
          <summary>
            <ChevronRightIcon size={16} /> View source
          </summary>
          {code}
        </details>
      ) : (
        code
      )}
    </Stack>
  );
}
