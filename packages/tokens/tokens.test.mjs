import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { tokens } from "./generated/index.js";
import manifest from "./generated/manifest.json" with { type: "json" };
import { resolve } from "./resolve.mjs";
import source from "./tokens.json" with { type: "json" };

const read = (file) => readFileSync(new URL(`./generated/${file}`, import.meta.url), "utf8");
const modes = ["light", "dark"];

test("resolves groups, root values and chained aliases", () => {
  const data = structuredClone(source);
  data.palette.alias = { $value: "{palette.white}" };
  data.theme.light.color.canvas.$value = "{palette.alias}";
  const entries = resolve(data);
  assert.equal(entries["color.canvas"].light, "#ffffff");
  assert.equal(entries["color.surface"].dark, "#0c0c0c");
  assert.equal(entries["density.comfortable.control.height"].light, entries["size.md"].light);
  assert.equal(entries["density.compact.control.height"].dark, entries["size.sm"].dark);
});

function rejects(pattern, mutate) {
  const data = structuredClone(source);
  mutate(data);
  assert.throws(() => resolve(data), pattern);
}

test("rejects missing references, cycles, and incompatible aliases", () => {
  rejects(/Missing reference/, (data) => {
    data.theme.dark.color.canvas.$value = "{palette.none}";
  });
  rejects(/Alias cycle/, (data) => {
    data.space[2].$value = "{space.4}";
    data.space[4].$value = "{space.2}";
  });
  rejects(/Incompatible type/, (data) => {
    data.type.body.$value = "{palette.white}";
  });
});

test("rejects incomplete themes in either direction and colliding CSS names", () => {
  for (const mode of modes) {
    rejects(/Incomplete themes/, (data) => {
      delete data.theme[mode].color.text.primary;
    });
  }
  rejects(/Duplicate output name/, (data) => {
    data["space-2"] = { $type: "dimension", $value: "{space.4}" };
  });
});

test("validates token values before formatting", () => {
  rejects(/Invalid color/, (data) => {
    data.palette.ink.$value.components[0] = 255;
  });
  rejects(/Invalid dimension/, (data) => {
    data.type.body.$value.unit = "em";
  });
  rejects(/Invalid cubicBezier/, (data) => {
    data.ease.standard.$value[0] = -0.1;
  });
  rejects(/Invalid duration/, (data) => {
    data.duration.press.$value.value = -1;
  });
  rejects(/Invalid icon size/, (data) => {
    data.icon[20].$value.value = 19;
  });
  rejects(/Incomplete densities/, (data) => {
    delete data.density.compact.row;
  });
  rejects(/Duplicate output name/, (data) => {
    data["control-height"] = { $type: "dimension", $value: "{size.sm}" };
  });
});

test("drift checks are deterministic and leave edits untouched", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "tact-tokens-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const file of ["tokens.json", "resolve.mjs", "products.mjs", "generate.mjs"]) {
    copyFileSync(new URL(file, import.meta.url), join(cwd, file));
  }
  const run = (...args) =>
    spawnSync(process.execPath, ["generate.mjs", ...args], { cwd, encoding: "utf8" });
  assert.equal(run().status, 0);
  assert.equal(run("--check").status, 0);
  const output = join(cwd, "generated", "tokens.css");
  writeFileSync(output, "edited");
  const result = run("--check");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Stale tokens\.css/);
  assert.equal(readFileSync(output, "utf8"), "edited");
  assert.equal(run().status, 0);
  assert.equal(readFileSync(output, "utf8"), read("tokens.css"));
  // Both "space.4" and "space4" would generate the Swift constant space4.
  const conflicting = { ...source, space4: { $type: "dimension", $value: "{space.4}" } };
  writeFileSync(join(cwd, "tokens.json"), JSON.stringify(conflicting));
  const duplicate = run();
  assert.equal(duplicate.status, 1);
  assert.match(duplicate.stderr, /Duplicate Swift name: space4/);
});

test("all resolved values match the distributed JSON and JavaScript", () => {
  assert.deepEqual(resolve(source), manifest);
  for (const mode of modes) {
    assert.deepEqual(Object.keys(tokens[mode]), Object.keys(manifest));
    for (const [key, entry] of Object.entries(manifest)) {
      assert.deepEqual(tokens[mode][key], entry[mode]);
    }
  }
});

test("web and Swift adapters agree on the portable fixture", () => {
  const web = read("tokens.css");
  const swift = read("TactTokens.swift");
  for (const mode of modes) {
    const ink = manifest["color.text.primary"][mode];
    const name = mode === "dark" ? "inkDark" : "inkLight";
    assert.ok(swift.includes(`let ${name}: UInt32 = 0x${ink.slice(1)}\n`));
    const block = web.split(`[data-tact-theme="${mode}"]`)[1].split("}")[0];
    assert.ok(block.includes(`--tact-color-text-primary: ${ink};`));
  }
  const values = {
    space4: "space.4",
    radiusMedium: "radius.md",
    bodySize: "type.body",
    bodyWeight: "weight.regular",
    iconControl: "icon.control",
    iconStroke: "icon.stroke",
  };
  for (const [swiftKey, key] of Object.entries(values)) {
    const { light, dark, unit } = manifest[key];
    assert.equal(light, dark);
    const webValue = unit === "logical" ? `${light / 16}rem` : light;
    assert.ok(web.includes(`--tact-${key.replaceAll(".", "-")}: ${webValue};`));
    const type = key === "weight.regular" ? "Int" : key === "icon.stroke" ? "Double" : "CGFloat";
    assert.ok(swift.includes(`let ${swiftKey}: ${type} = ${light}\n`));
  }
});

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const n = Number.parseInt(channel, 16) / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const mode of modes) {
  test(`${mode} text, feedback, action, focus and control contrast`, () => {
    function contrast(foreground, background, minimum = 4.5) {
      const values = [foreground, background].map((k) => luminance(tokens[mode][`color.${k}`]));
      const ratio = (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
      assert.ok(ratio >= minimum, `${foreground} on ${background} measures ${ratio.toFixed(3)}:1`);
    }
    const feedback = ["success", "warning", "error", "information"];
    const text = ["text.primary", "text.secondary", "text.muted", "text.tertiary"];
    for (const surface of ["canvas", "surface", "surface.raised", "surface.subtle"]) {
      for (const ink of [...text, ...feedback]) contrast(ink, surface);
      contrast("border.control", surface, 3);
      contrast("focus", surface, 3);
    }
    for (const key of feedback) contrast(key, `${key}.background`);
    for (const key of ["primary", "secondary", "destructive"]) {
      contrast(`action.${key}.foreground`, `action.${key}.background`);
    }
  });
}

test("scrollbar colors follow each foreground and preserve the canvas-composited RGB contract", () => {
  const states = ["thumb", "hover", "pressed"];
  const colors = (mode) => states.map((state) => tokens[mode][`color.scrollbar.${state}`]);
  // The translucent thumb has lower contrast than a control border. Check its
  // exact paint separately, including darker hover and pressed states in dark mode.
  assert.deepEqual(colors("light"), ["#c6c6c6", "#b4b4b4", "#a6a6a6"]);
  assert.deepEqual(colors("dark"), ["#444444", "#3e3e3e", "#393939"]);
  const data = structuredClone(source);
  data.scrollbar.opacity.$value = 0.5;
  data.theme.light.color.text.primary.$value = "{palette.blue-deep}";
  data.theme.light.color.focus.$value = "{theme.light.color.scrollbar.thumb}";
  const resolved = resolve(data);
  assert.equal(resolved["color.scrollbar.thumb"].light, "#8aaad5");
  assert.equal(resolved["color.focus"].light, "#8aaad5");
  rejects(/Invalid scrollbar.hover-black/, (data) => {
    data.scrollbar["hover-black"].$value = 9;
  });
  rejects(/Alias cycle/, (data) => {
    data.theme.dark.color.text.primary.$value = "{theme.dark.color.scrollbar.thumb}";
  });
});

test("scrollbar geometry stays in CSS pixels and only the fade responds to reduced motion", () => {
  const css = read("tokens.css");
  for (const [name, px] of Object.entries({ thickness: 7, grab: 11, spacing: 8, edge: 32 })) {
    assert.ok(css.includes(`--tact-scrollbar-${name}: ${px}px;`));
  }
  const [normal, reduced] = css.split("@media (prefers-reduced-motion: reduce)");
  assert.deepEqual(normal.match(/--tact-duration-scrollbar: [^;]+/g), [
    "--tact-duration-scrollbar: 180ms",
  ]);
  assert.ok(normal.includes("--tact-ease-scrollbar: cubic-bezier(0.42, 0, 0.58, 1);"));
  assert.ok(reduced.includes("--tact-duration-scrollbar: 0ms;"));
  assert.deepEqual(css.match(/--tact-scrollbar-delay: [^;]+/g), ["--tact-scrollbar-delay: 400ms"]);
});

test("corner presets preserve the radius hierarchy and leave full rounding alone", () => {
  const css = read("tokens.css");
  const roles = ["detail", "item", "control", "surface", "overlay", "display"];
  for (const preset of ["sharp", "crisp", "round", "soft"]) {
    const block = css.split(`[data-tact-corners="${preset}"]`)[1].split("}")[0];
    let previous = 0;
    for (const role of roles) {
      const key = `corners.${preset}.${role}`;
      const size = manifest[key].light;
      assert(size > previous);
      assert.equal(size, manifest[key].dark);
      if (preset === "round") assert.equal(size, manifest[`radius.${role}`].light);
      assert(block.includes(`var(--tact-corners-${preset}-${role})`));
      previous = size;
    }
    assert(!block.includes("radius-full"));
  }
});
