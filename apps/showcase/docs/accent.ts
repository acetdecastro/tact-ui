// Match the sRGB mix used by primary buttons on hover. Adjust only until
// the weaker of the resting and hovered pairs meets normal-text contrast.
function channel(value: number) {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
function luminance([r, g, b]: number[]) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function ratio(a: number[], b: number[]) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function rgb(hex: string) {
  return [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
}

export function accentPair(accent: string, dark: boolean) {
  const ink = dark ? "#111111" : "#ffffff";
  const foreground = rgb(ink);
  const input = rgb(accent);
  const target = dark ? 255 : 0;
  for (let step = 0; step <= 100; step++) {
    const color = input.map((c) => Math.round(c + ((target - c) * step) / 100));
    const hover = color.map((c, i) => c * 0.89 + foreground[i] * 0.11);
    const contrast = Math.min(ratio(color, foreground), ratio(hover, foreground));
    if (contrast >= 4.55)
      return {
        background: `#${color.map((v) => v.toString(16).padStart(2, "0")).join("")}`,
        foreground: ink,
        contrast,
      };
  }
  throw Error("Invalid accent color");
}

export function themePreset(accent: string, radius: string, density: string) {
  const light = accentPair(accent, false);
  const dark = accentPair(accent, true);
  const corners =
    radius === "crisp"
      ? `
  --tact-radius-sm: .25rem;
  --tact-radius-md: .375rem;
  --tact-radius-lg: .5rem;
  --tact-radius-xl: .75rem;
  --tact-radius-full: .375rem;`
      : "";
  function colors(scheme: "light" | "dark", indent = "  ") {
    const pair = scheme === "light" ? light : dark;
    return [
      `color-scheme: ${scheme};`,
      `--tact-color-action-primary-background: ${pair.background};`,
      `--tact-color-action-primary-foreground: ${pair.foreground};`,
    ]
      .map((line) => indent + line)
      .join("\n");
  }
  const css = `/* <section class="journal" data-tact-theme="system" data-tact-density="${density}"> */
.journal[data-tact-theme] {
  color: var(--tact-color-text-primary);
  background: var(--tact-color-canvas);${corners}
}

.journal[data-tact-theme="light"],
.journal[data-tact-theme="system"] {
${colors("light")}
}

.journal[data-tact-theme="dark"] {
${colors("dark")}
}

@media (prefers-color-scheme: dark) {
  .journal[data-tact-theme="system"] {
${colors("dark", "    ")}
  }
}`;
  return { light, dark, css };
}
