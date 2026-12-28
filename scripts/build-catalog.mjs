import { writeFileSync } from "node:fs";
import { catalog } from "../apps/showcase/docs/catalog.ts";

// npm runs this build in packages/react, two levels below the repository root like apps/showcase.
writeFileSync("dist/catalog.json", JSON.stringify(catalog));
