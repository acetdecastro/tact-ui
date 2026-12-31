import { catalog } from "../../docs/catalog";
import { exampleCode } from "../../docs/source";

export const dynamic = "force-static";

export async function GET() {
  const components = await Promise.all(
    catalog.components.map(async (guide) => ({
      ...guide,
      example: await exampleCode(guide.name),
    })),
  );
  const patterns = await Promise.all(
    catalog.patterns.map(async (pattern) => ({
      ...pattern,
      example: await exampleCode(pattern.file),
    })),
  );
  return Response.json({ ...catalog, components, patterns });
}
