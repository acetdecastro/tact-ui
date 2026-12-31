import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { productThemes, tokens } from "./generated/index.js";
import manifest from "./generated/manifest.json" with { type: "json" };
import { resolveProducts } from "./products.mjs";
import source from "./tokens.json" with { type: "json" };

const read = (file) => readFileSync(new URL(`./generated/${file}`, import.meta.url), "utf8");
const css = read("tokens.css");
const swift = read("TactTokens.swift");

// Existing app scopes must keep their visual contract when a new version ships.
test("published v1 presets stay stable when the catalog grows", () => {
  const v1 = {
    "folio-v1": ["#803c38", "#f1aa98", "serif", "soft", "comfortable", 1],
    "ledger-v1": ["#195538", "#88dcaa", "sans", "crisp", "compact", 0.75],
    "relay-v1": ["#404181", "#b3b8ff", "sans", "round", "compact", 1],
    "rezly-v1": ["#075f62", "#80ded4", "rounded", "round", "comfortable", 0.9],
  };
  for (const [id, values] of Object.entries(v1)) {
    const { accent, typography, corners, density, motionScale } = productThemes[id];
    assert.deepEqual([accent.light, accent.dark, typography, corners, density, motionScale], values);
  }
  const next = structuredClone(source);
  const catalog = next.$extensions["org.tact-ui.products"];
  catalog["folio-v2"] = { ...catalog["folio-v1"], corners: "crisp" };
  const resolved = resolveProducts(next, manifest);
  assert.equal(resolved["folio-v2"].corners, "crisp");
  assert.equal(resolved["folio-v1"].corners, "soft");
});

test("presets reject invalid selectors, missing references and unsupported platform choices", () => {
  function rejects(message, change, id = "future-v1") {
    const data = structuredClone(source);
    const catalog = data.$extensions["org.tact-ui.products"];
    catalog[id] = { ...catalog["folio-v1"], ...change };
    assert.throws(() => resolveProducts(data, manifest), message);
  }
  rejects(/version/, {}, "folio");
  rejects(/version/, {}, "folio-v0");
  rejects(/light accent/, { accent: { light: "{space.1}" } });
  rejects(/dark accent/, { accent: { light: "{palette.ink}" } });
  rejects(/corners/, { corners: "square" });
  rejects(/typography/, { typography: "sans;}" });
  rejects(/density/, { density: "loose" });
  rejects(/motion scale/, { motionScale: 1.1 });
  rejects(/motion scale/, { motionScale: -1 });
  rejects(/definition/, { font: "serif" });
});

test("CSS, Swift and ESM agree on preset names, paired accents, geometry and motion", () => {
  assert.deepEqual(resolveProducts(source, manifest), productThemes);
  for (const [name, product] of Object.entries(productThemes)) {
    const selector = `[data-tact-product="${name}"]`;
    const block = css.split(`${selector}) {`)[1].split("}")[0];
    const native = name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    assert.ok(swift.includes(`case ${native} = "${name}"`));
    assert.ok(swift.includes(`case .${native}: .${product.corners}`));
    assert.ok(swift.includes(`case .${native}: ${product.motionScale}\n`));
    for (const mode of ["light", "dark"]) {
      const color = product.accent[mode];
      assert.ok(block.includes(`--tact-product-accent-${mode}: ${color};`));
      assert.ok(swift.includes(`${mode}: 0x${color.slice(1)}`));
    }
    for (const role of ["press", "selection", "transition", "gesture"]) {
      const duration = tokens.light[`duration.${role}`] * product.motionScale;
      assert.ok(block.includes(`--tact-duration-${role}: ${duration}ms;`));
    }
  }
});

function channels(hex) {
  return hex.slice(1).match(/../g).map((byte) => Number.parseInt(byte, 16) / 255);
}
function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

test("accent text and hover meet normal-text contrast across appearances", () => {
  for (const [name, product] of Object.entries(productThemes)) {
    for (const mode of ["light", "dark"]) {
      const ink = channels(tokens[mode]["color.action.primary.foreground"]);
      const fill = channels(product.accent[mode]);
      const hover = fill.map((channel, i) => 0.89 * channel + 0.11 * ink[i]);
      for (const color of [fill, hover]) {
        assert.ok(contrast(color, ink) >= 4.5, name);
        for (const surface of ["canvas", "surface.raised", "surface.subtle"]) {
          assert.ok(contrast(color, channels(tokens[mode][`color.${surface}`])) >= 3, name);
        }
      }
    }
  }
});
