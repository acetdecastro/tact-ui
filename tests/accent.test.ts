import { expect, test } from "vitest";
import { accentPair } from "../apps/showcase/docs/accent";

test("primary colors allow normal text on both resting and hovered surfaces", () => {
  for (const dark of [false, true]) {
    for (const accent of [
      "#000000",
      "#ffffff",
      "#ff0000",
      "#00ff00",
      "#0000ff",
      "#888888",
      "#e66b36",
      "#312f47",
      "#6e6e6e",
    ]) {
      const pair = accentPair(accent, dark);
      expect(pair.contrast).toBeGreaterThanOrEqual(4.5);
      expect(pair.foreground).toBe(dark ? "#111111" : "#ffffff");
      expect(pair.background).toMatch(/^#[0-9a-f]{6}$/);
    }
  }
  expect(accentPair("#244634", false).background).toBe("#244634");
  expect(accentPair("#c3e2ad", true).background).toBe("#c3e2ad");
});
