import { workspaceGuides } from "./workspace-guides.ts";
import { coreGuides, type Guide } from "./guides.ts";
import { formGuides } from "./form-guides.ts";
import { overlayGuides } from "./overlay-guides.ts";

export const guides: Record<string, Guide> = {
  ...workspaceGuides,
  ...coreGuides,
  ...formGuides,
  ...overlayGuides,
};
