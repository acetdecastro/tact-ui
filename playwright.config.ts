import { defineConfig } from "@playwright/test";
const dev = !!process.env.TACT_DEV;
const baseURL = dev ? "http://localhost:3167" : "http://localhost:3179";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 3,
  // Only the explicit update command may change reviewed captures, even on a fresh checkout.
  updateSnapshots: "none",
  snapshotPathTemplate: "{testDir}/../docs/screenshots/{arg}{ext}",
  expect: { toHaveScreenshot: { threshold: 0.15, maxDiffPixelRatio: 0.0005 } },
  timeout: 60000,
  use: {
    baseURL,
    trace: "retain-on-failure",
    colorScheme: "light",
    viewport: { width: 1440, height: 900 },
  },
  webServer: dev
    ? undefined
    : { command: "npm run start -w showcase -- --port 3179", url: baseURL, timeout: 90000 },
});
