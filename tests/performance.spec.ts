import { expect, test } from "@playwright/test";

// Cold loads in a fresh context. Count all same-origin chunks including lazy imports and
// prefetches. Decoded sizes are independent of HTTP compression and machine speed.
const budgets = [
  { path: "/", scriptKiB: 1350, htmlKiB: 110 },
  { path: "/components/button", scriptKiB: 1100, htmlKiB: 140 },
  { path: "/examples/reader", scriptKiB: 1400, htmlKiB: 30 },
  { path: "/examples/invoices", scriptKiB: 1270, htmlKiB: 65 },
  { path: "/examples/relay", scriptKiB: 1050, htmlKiB: 16 },
];

for (const { path, scriptKiB, htmlKiB } of budgets) {
  test(`cold production load stays within budget for ${path}`, async ({ page }, info) => {
    test.skip(Boolean(process.env.TACT_DEV), "Development serves unoptimized chunks.");
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();
    const sizes = await page.evaluate(() => {
      const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const chunks = resources.filter(({ name }) => new URL(name).pathname.endsWith(".js"));
      const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      return {
        html: navigation.decodedBodySize,
        scripts: chunks.reduce((total, chunk) => total + chunk.decodedBodySize, 0),
        chunks: chunks.map(({ name, decodedBodySize }) => [new URL(name).pathname, decodedBodySize]),
      };
    });
    await info.attach("cold-load.json", {
      body: JSON.stringify(sizes),
      contentType: "application/json",
    });
    expect(sizes.html).toBeGreaterThan(0);
    expect(sizes.scripts).toBeGreaterThan(0);
    expect(sizes.html).toBeLessThanOrEqual(htmlKiB * 1024);
    expect(sizes.scripts).toBeLessThanOrEqual(scriptKiB * 1024);
  });
}
