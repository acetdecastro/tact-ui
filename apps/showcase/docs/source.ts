// Only the server reads source. Keep each example self-contained so the page
// and the code a reader copies always exercise the same implementation.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function exampleCode(name: string) {
  if (!/^\w+$/.test(name)) throw new Error("Invalid component name");
  return readFile(join(process.cwd(), "docs", "previews", `${name}.tsx`), "utf8");
}
