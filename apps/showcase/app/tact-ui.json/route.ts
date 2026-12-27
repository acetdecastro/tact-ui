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
  return Response.json({ ...catalog, components });
}
