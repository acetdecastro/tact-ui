// Only the server reads source. Keep each example self-contained so the page
// and the code a reader copies always exercise the same implementation.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function exampleCode(name: string) {
  if (!/^\w+$/.test(name)) throw new Error("Invalid component name");
  const files = ["workspace-examples.tsx", "examples.tsx", "form-examples.tsx", "overlay-examples.tsx"];
  for (const file of files) {
    const source = await readFile(join(process.cwd(), "docs", file), "utf8");
    const start = source.indexOf(`export function ${name}Example(`);
    if (start < 0) continue;
    const end = source.indexOf("\n}", start);
    if (end < 0) break;
    const body = source.slice(start, end + 2);
    // Import only symbols actually used from the shared file. Local helper
    // components and hooks stay local, including a ToastProvider's children.
    const imports = [...source.matchAll(/import\s*\{([^{}]+)\}\s*from\s*["']([^"']+)["']/g)].flatMap(
      ([, names, module]) => {
        const used = names
          .split(",")
          .map((key) => key.trim())
          .filter((key) => key && new RegExp(`\\b${key.replace(/^type /, "")}\\b`).test(body));
        return used.length ? [`import { ${used.join(", ")} } from "${module}";`] : [];
      },
    );
    return `"use client";\n${imports.join("\n")}\n\n${body}`;
  }
  throw new Error(`Missing example for ${name}`);
}
