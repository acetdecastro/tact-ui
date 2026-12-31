import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import manifest from "./generated/manifest.json" with { type: "json" };

const swift = readFileSync(new URL("./generated/TactTokens.swift", import.meta.url), "utf8");
const declarations = new Map();
for (const [, name, value] of swift.matchAll(/static let (\w+)(?:: [^=]+)? = (.+(?:\n {8}.+)*)/g)) {
  assert.ok(!declarations.has(name), `Duplicate Swift declaration ${name}`);
  declarations.set(name, value);
}

function declaration(key) {
  const [root, ...parts] = key.split(/[.-]/);
  const name = root + parts.map((part) => part[0].toUpperCase() + part.slice(1)).join("");
  assert.ok(declarations.has(name), `Missing Swift token ${key}`);
  return declarations.get(name);
}

test("both appearances of all semantic colors and shadows survive Swift generation", () => {
  for (const [key, entry] of Object.entries(manifest)) {
    if (key.startsWith("color.")) {
      const pair = declaration(key).match(/light: (0x[\da-f]{6}), dark: (0x[\da-f]{6})/);
      assert.ok(pair, key);
      assert.deepEqual(
        pair.slice(1).map(Number),
        [entry.light, entry.dark].map((value) => Number.parseInt(value.slice(1), 16)),
        key,
      );
    }
    if (entry.type === "shadow") {
      const pair = declaration(key);
      for (const mode of ["light", "dark"]) {
        const { color, ...values } = entry[mode];
        const line = pair.split("\n").find((row) => row.trim().startsWith(mode));
        assert.ok(line.includes(`color: 0x${color.slice(1)},`), key);
        for (const [field, value] of Object.entries(values)) {
          assert.ok(line.includes(`${field}: ${value}${field === "spread" ? ")" : ","}`), key);
        }
      }
    }
  }
  assert.ok(swift.includes("#if canImport(SwiftUI)"));
  assert.ok(swift.includes("func color(for scheme: ColorScheme) -> Color"));
});

test("Swift dimensions, fonts, scales, density and unitless metrics match the manifest", () => {
  for (const [key, entry] of Object.entries(manifest)) {
    if (!["dimension", "fontFamily", "fontWeight", "number"].includes(entry.type)) continue;
    assert.equal(entry.light, entry.dark, key);
    assert.equal(JSON.parse(declaration(key)), entry.light, key);
  }
});

test("SwiftUI animations use the manifest curve and convert milliseconds to seconds", () => {
  for (const [key, entry] of Object.entries(manifest)) {
    if (entry.type === "cubicBezier") {
      const points = [...declaration(key).matchAll(/[xy][12]: ([^,)]+)/g)].map(([, n]) => Number(n));
      assert.deepEqual(points, entry.light, key);
    }
    if (entry.type === "duration") {
      assert.equal(Number(declaration(key)), entry.light / 1000, key);
      if (key === "scrollbar.delay") continue;
      const name = key.slice("duration.".length);
      const duration = `duration${name[0].toUpperCase()}${name.slice(1)}`;
      const ease = key === "duration.scrollbar" ? "easeScrollbar" : "easeStandard";
      assert.equal(declaration(`animation.${name}`), `${ease}.animation(duration: ${duration})`);
    }
  }
  assert.ok(swift.includes("Animation.timingCurve(x1, y1, x2, y2, duration: duration)"));
});
