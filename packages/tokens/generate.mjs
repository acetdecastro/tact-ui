import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "./resolve.mjs";
import source from "./tokens.json" with { type: "json" };

const manifest = resolve(source);
const entries = Object.entries(manifest);
const notice = "Generated from tokens.json. Run npm run tokens to refresh.";
const cssName = (key) => `--tact-${key.replaceAll(".", "-")}`;
const rem = (value) => `${value / 16}rem`;

function web(token, mode) {
  const value = token[mode];
  switch (token.type) {
    case "dimension":
      return rem(value);
    case "duration":
      return `${value}ms`;
    case "fontFamily":
      return `"${value}", system-ui, sans-serif`;
    case "cubicBezier":
      return `cubic-bezier(${value.join(", ")})`;
    case "shadow": {
      const { offsetX, offsetY, blur, spread, color, alpha } = value;
      const opacity = Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0");
      return `${rem(offsetX)} ${rem(offsetY)} ${rem(blur)} ${rem(spread)} ${color}${opacity}`;
    }
    default:
      return value;
  }
}

function tokenizeCSS() {
  const declarations = (filter, mode = "light") =>
    entries
      .filter(([name]) => filter(name))
      .map(([name, token]) => `  ${cssName(name)}: ${web(token, mode)};`)
      .join("\n");
  const palette = (name) => Object.hasOwn(source.theme.light, name.split(".")[0]);
  const density = (option) =>
    entries
      .filter(([name]) => name.startsWith(`density.${option}.`))
      .map(([name]) => `  ${cssName(name.split(".").slice(2).join("."))}: var(${cssName(name)});`)
      .join("\n");
  return `/* ${notice} */
:where(:root) {
${declarations((name) => !palette(name))}
}
:where(:root, [data-tact-density="comfortable"]) {
${density("comfortable")}
}
:where([data-tact-density="compact"]) {
${density("compact")}
}
:where(:root, [data-tact-theme="light"], [data-tact-theme="system"]) {
${declarations(palette)}
}
:where([data-tact-theme="dark"]) {
${declarations(palette, "dark")}
}
@media (prefers-color-scheme: dark) {
  :where(:root:not([data-tact-theme="light"]), [data-tact-theme="system"]) {
${declarations(palette, "dark").replace(/^/gm, "  ")}
  }
}
@media (prefers-reduced-motion: reduce) {
  :where(:root) {
${entries
  .filter(([, token]) => token.type === "duration")
  .map(([key]) => `    ${cssName(key)}: 0ms;`)
  .join("\n")}
  }
}
`;
}

// Tailwind is optional. Expose scoped utilities and the registry's semantic names
// without adding shadcn variables to otherwise unrelated consumer pages.
function tailwindCSS() {
  const groups = {
    color: "color",
    space: "spacing",
    radius: "radius",
    type: "text",
    font: "font",
    weight: "font-weight",
    shadow: "shadow",
    blur: "blur",
    ease: "ease",
  };
  const aliases = {
    background: "canvas",
    foreground: "text.primary",
    card: "surface",
    "card-foreground": "text.primary",
    popover: "surface.raised",
    "popover-foreground": "text.primary",
    primary: "action.primary.background",
    "primary-foreground": "action.primary.foreground",
    secondary: "action.secondary.background",
    "secondary-foreground": "action.secondary.foreground",
    muted: "surface.subtle",
    "muted-foreground": "text.muted",
    accent: "surface.subtle",
    "accent-foreground": "text.primary",
    destructive: "action.destructive.background",
    "destructive-foreground": "action.destructive.foreground",
    border: "border.subtle",
    input: "border.control",
    ring: "focus",
  };
  const rules = [];
  for (const [name] of entries) {
    const [group, ...path] = name.split(".");
    if (Object.hasOwn(groups, group)) {
      rules.push(`  --${groups[group]}-tact-${path.join("-")}: var(${cssName(name)});`);
    }
  }
  for (const [name, ref] of Object.entries(aliases)) {
    if (!manifest[`color.${ref}`]) throw new Error(`Unresolved shadcn alias ${name}`);
    rules.push(`  --color-${name}: var(${cssName(`color.${ref}`)});`);
  }
  return `/* ${notice} */\n@theme inline {\n${rules.join("\n")}\n}\n`;
}

function swift() {
  const ink = manifest["color.text.primary"];
  return `// ${notice}
import CoreGraphics

enum TactTokens {
    // Opaque sRGB packed as 0xRRGGBB.
    static let inkLight: UInt32 = 0x${ink.light.slice(1)}
    static let inkDark: UInt32 = 0x${ink.dark.slice(1)}
    static let space4: CGFloat = ${manifest["space.4"].light}
    static let radiusMedium: CGFloat = ${manifest["radius.md"].light}
    static let bodySize: CGFloat = ${manifest["type.body"].light}
    static let bodyWeight: Int = ${manifest["weight.regular"].light}
    static let iconControl: CGFloat = ${manifest["icon.control"].light}
    static let iconStroke: Double = ${manifest["icon.stroke"].light}
}
`;
}

const values = (mode) => Object.fromEntries(entries.map(([key, token]) => [key, token[mode]]));
const tokens = JSON.stringify({ light: values("light"), dark: values("dark") }, null, 2);
const iconSizes = entries.filter(([name]) => /^icon\.\d+$/.test(name)).map(([, token]) => token.light);
const files = {
  "manifest.json": `${JSON.stringify(manifest, null, 2)}\n`,
  "tokens.css": tokenizeCSS(),
  "theme.css": tailwindCSS(),
  "index.js": `// ${notice}\nexport const tokens = ${tokens};\n`,
  "index.d.ts": `// ${notice}
export declare const tokens: ${tokens};
export type Theme = keyof typeof tokens;
export type TokenName = keyof typeof tokens.light;
export type IconSize = ${iconSizes.join(" | ")};
`,
  "TactTokens.swift": swift(),
};

const directory = new URL("./generated/", import.meta.url);
const check = process.argv.includes("--check");
if (!check) mkdirSync(directory, { recursive: true });
for (const [file, contents] of Object.entries(files)) {
  const url = new URL(file, directory);
  if (!check) {
    writeFileSync(url, contents);
  } else if (!existsSync(url) || readFileSync(url, "utf8") !== contents) {
    console.error(`Stale ${file}. Run npm run tokens.`);
    process.exitCode = 1;
  }
}
