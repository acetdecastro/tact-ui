// Run on the server so each route ships its own example source. Keep the
// preview and the copyable snippet in sync without evaluating strings.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function exampleCode(name: string) {
  const source = await readFile(join(process.cwd(), "docs/examples.tsx"), "utf8");
  const start = source.indexOf(`export function ${name}Example(`);
  const end = source.indexOf("\n}", start);
  if (start < 0 || end < 0) throw new Error(`Missing example for ${name}`);
  const body = source.slice(start, end + 2);
  const imports = new Set([name, ...Array.from(body.matchAll(/<([A-Z]\w*)\b/g), (match) => match[1])]);
  const hooks = [...new Set(body.match(/\buse[A-Z]\w*(?=\()/g) ?? [])];
  const react = hooks.length ? `import { ${hooks.join(", ")} } from "react";\n` : "";
  return `"use client";\n${react}import { ${[...imports].join(", ")} } from "@tact-ui/react";\n\n${body}`;
}
