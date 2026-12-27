import { workspaceGuides } from "./workspace-guides";
import { coreGuides, type Guide } from "./guides";
import { formGuides } from "./form-guides";
import { overlayGuides } from "./overlay-guides";

export const guides: Record<string, Guide> = {
  ...workspaceGuides,
  ...coreGuides,
  ...formGuides,
  ...overlayGuides,
};
