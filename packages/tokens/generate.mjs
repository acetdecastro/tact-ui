import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolveProducts, swiftProducts } from "./products.mjs";
import { resolve } from "./resolve.mjs";
import source from "./tokens.json" with { type: "json" };

const manifest = resolve(source);
const products = resolveProducts(source, manifest);
const entries = Object.entries(manifest);
const notice = "Generated from tokens.json. Run npm run tokens to refresh.";
const cssName = (key) => `--tact-${key.replaceAll(".", "-")}`;
const rem = (value) => `${value / 16}rem`;

function web(key, mode) {
  const token = manifest[key];
  const value = token[mode];
  switch (token.type) {
    case "dimension":
      return key.startsWith("scrollbar.") ? `${value}px` : rem(value);
    case "color": {
      // Mix at the theme boundary so transparent thumbs follow foreground overrides.
      if (key === "color.scrollbar.thumb")
        return "color-mix(in srgb, var(--tact-color-text-primary) calc(var(--tact-scrollbar-opacity) * 100%), transparent)";
      if (key === "color.scrollbar.hover" || key === "color.scrollbar.pressed") {
        const state = key.split(".")[2];
        return `color-mix(in srgb, var(--tact-color-scrollbar-thumb), black calc(var(--tact-scrollbar-${state}-black) * 100%))`;
      }
      return value;
    }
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

const presets = Object.keys(source.corners).filter((key) => !key.startsWith("$"));
const roles = Object.keys(source.corners.round);

const radiusAliases = new Map(
  roles.map((role) => {
    const key = `radius.${role}`;
    const reference = source.radius[role].$value.match(/^\{(radius\.[a-z0-9]+)\}$/);
    if (!reference) throw new Error(`Expected a radius scale reference for ${key}`);
    for (const preset of presets) {
      if (manifest[`corners.${preset}.${role}`]?.type !== "dimension")
        throw new Error(`Missing corner dimension for ${preset}.${role}`);
    }
    return [key, cssName(reference[1])];
  }),
);

// Explicit density and corner choices have priority over a product default.
function presetSelectors(attribute, preset) {
  const defaults = Object.entries(products)
    .filter(([, product]) => product[attribute] === preset)
    .map(([id]) => `[data-tact-product="${id}"]:not([data-tact-${attribute}])`);
  return [`[data-tact-${attribute}="${preset}"]`, ...defaults].join(", ");
}

function cornerCSS(preset) {
  const rules = roles.map(
    (role) => `  ${radiusAliases.get(`radius.${role}`)}: var(--tact-corners-${preset}-${role});`,
  );
  return `:where(${presetSelectors("corners", preset)}) {
${rules.join("\n")}
}`;
}

function productCSS([id, { accent, motionScale, typography }]) {
  const sans = web("font.sans", "light");
  const fonts = { sans, serif: "ui-serif, Georgia, serif", rounded: `ui-rounded, ${sans}` };
  const motion = entries
    .filter(([name]) => name.startsWith("duration.") && name !== "duration.scrollbar")
    .map(([name, token]) => `  ${cssName(name)}: ${token.light * motionScale}ms;`)
    .join("\n");
  return `:where([data-tact-product="${id}"]) {
  --tact-product-accent-light: ${accent.light};
  --tact-product-accent-dark: ${accent.dark};
  --tact-font-sans: ${fonts[typography]};
${motion}
}`;
}

function tokenizeCSS() {
  const declarations = (filter, mode = "light") =>
    entries
      .filter(([name]) => filter(name))
      .map(([name]) => {
        const value = web(name, mode);
        const resolved =
          name === "color.action.primary.background"
            ? `var(--tact-product-accent-${mode}, ${value})`
            : value;
        return `  ${cssName(name)}: ${resolved};`;
      })
      .join("\n");
  const palette = (name) => Object.hasOwn(source.theme.light, name.split(".")[0]);
  const density = (option) =>
    entries
      .filter(([name]) => name.startsWith(`density.${option}.`))
      .map(([name]) => `  ${cssName(name.split(".").slice(2).join("."))}: var(${cssName(name)});`)
      .join("\n");
  return `/* ${notice} */
:where(:root) {
${declarations((name) => !palette(name) && !radiusAliases.has(name))}
}
${Object.entries(products).map(productCSS).join("\n")}
:where(:root, [data-tact-corners], [data-tact-product]) {
${Array.from(radiusAliases, ([key, size]) => `  ${cssName(key)}: var(${size});`).join("\n")}
}
${presets.map(cornerCSS).join("\n")}
:where(:root, ${presetSelectors("density", "comfortable")}) {
${density("comfortable")}
}
:where(${presetSelectors("density", "compact")}) {
${density("compact")}
}
:where(:root, [data-tact-product], [data-tact-theme="light"], [data-tact-theme="system"]) {
${declarations(palette)}
}
:where([data-tact-theme="dark"]) {
${declarations(palette, "dark")}
}
@media (prefers-color-scheme: dark) {
  :where(:root:not([data-tact-theme="light"]), [data-tact-theme="system"], [data-tact-product]:not([data-tact-theme])) {
${declarations(palette, "dark").replace(/^/gm, "  ")}
  }
}
@media (prefers-reduced-motion: reduce) {
  :where(:root, [data-tact-product]) {
${entries
  .filter(([key]) => key.startsWith("duration."))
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

function swiftName(key) {
  return key.replace(/[.-]([a-z0-9])/g, (_, char) => char.toUpperCase());
}

function swiftShadow({ color, alpha, offsetX, offsetY, blur, spread }) {
  return `Shadow(color: 0x${color.slice(1)}, alpha: ${alpha}, offsetX: ${offsetX}, offsetY: ${offsetY}, blur: ${blur}, spread: ${spread})`;
}

function swift() {
  const constants = [];
  const animations = [];
  const identifiers = new Set(["inkLight", "inkDark", "radiusMedium", "bodySize", "bodyWeight"]);
  function register(name) {
    if (identifiers.has(name)) throw new Error(`Duplicate Swift name: ${name}`);
    identifiers.add(name);
  }
  function emit(name, type, value) {
    register(name);
    constants.push(`    public static let ${name}: ${type} = ${value}`);
  }

  for (const [key, { type, light, dark }] of entries) {
    // Native consumers select semantic roles. Palette literals remain an authoring detail.
    if (key.startsWith("palette.")) continue;
    const name = swiftName(key);
    switch (type) {
      case "color":
        emit(name, "Appearance<UInt32>", `.init(light: 0x${light.slice(1)}, dark: 0x${dark.slice(1)})`);
        break;
      case "shadow":
        emit(
          name,
          "Appearance<Shadow>",
          `.init(
        light: ${swiftShadow(light)},
        dark: ${swiftShadow(dark)}
    )`,
        );
        break;
      case "dimension":
        emit(name, "CGFloat", light);
        break;
      case "number":
        emit(name, "Double", light);
        break;
      case "fontFamily":
        emit(name, "String", JSON.stringify(light));
        break;
      case "fontWeight":
        emit(name, "Int", light);
        break;
      case "duration": {
        emit(name, "Double", light / 1000);
        if (!key.startsWith("duration.")) break;
        const animation = name.replace(/^duration/, "animation");
        const ease = key === "duration.scrollbar" ? "easeScrollbar" : "easeStandard";
        register(animation);
        animations.push(`    static let ${animation} = ${ease}.animation(duration: ${name})`);
        break;
      }
      case "cubicBezier": {
        const [x1, y1, x2, y2] = light;
        emit(name, "TimingCurve", `.init(x1: ${x1}, y1: ${y1}, x2: ${x2}, y2: ${y2})`);
        break;
      }
      default:
        throw new Error(`Unsupported Swift token type: ${type} at ${key}`);
    }
  }

  const ink = manifest["color.text.primary"];
  return `// ${notice}
#if canImport(CoreGraphics)
import CoreGraphics
#else
import Foundation
#endif

public enum TactTokens {
${swiftProducts(products, swiftName)}

    public enum Corners: String, Sendable, CaseIterable {
        case ${presets.join(", ")}

${roles
  .map(
    (role) => `        public var ${role}: CGFloat {
            switch self {
${presets.map((preset) => `            case .${preset}: TactTokens.${swiftName(`corners.${preset}.${role}`)}`).join("\n")}
            }
        }`,
  )
  .join("\n\n")}
    }

    public struct Appearance<Value: Sendable>: Sendable {
        public let light: Value
        public let dark: Value
    }

    public struct Shadow: Sendable {
        public let color: UInt32
        public let alpha: Double
        public let offsetX, offsetY, blur, spread: CGFloat
    }

    public struct TimingCurve: Sendable {
        public let x1, y1, x2, y2: Double
    }

    // Dimensions are points, durations are seconds, colors are opaque 0xRRGGBB sRGB.
${constants.join("\n")}

    // Original fixture names.
    public static let inkLight: UInt32 = 0x${ink.light.slice(1)}
    public static let inkDark: UInt32 = 0x${ink.dark.slice(1)}
    public static let radiusMedium: CGFloat = ${manifest["radius.md"].light}
    public static let bodySize: CGFloat = ${manifest["type.body"].light}
    public static let bodyWeight: Int = ${manifest["weight.regular"].light}
}

#if canImport(SwiftUI)
import SwiftUI

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens.Appearance {
    func value(for scheme: ColorScheme) -> Value {
        scheme == .dark ? dark : light
    }
}

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens.Appearance where Value == UInt32 {
    func color(for scheme: ColorScheme) -> Color {
        let rgb = value(for: scheme)
        return Color(.sRGB,
                     red: Double((rgb >> 16) & 0xff) / 255,
                     green: Double((rgb >> 8) & 0xff) / 255,
                     blue: Double(rgb & 0xff) / 255)
    }
}

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens.TimingCurve {
    func animation(duration: Double) -> Animation {
        Animation.timingCurve(x1, y1, x2, y2, duration: duration)
    }
}

@available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
public extension TactTokens {
${animations.join("\n")}
}
#endif
`;
}

const values = (mode) => Object.fromEntries(entries.map(([key, token]) => [key, token[mode]]));
const tokens = JSON.stringify({ light: values("light"), dark: values("dark") }, null, 2);
const productThemes = JSON.stringify(products, null, 2);
const iconSizes = entries.filter(([name]) => /^icon\.\d+$/.test(name)).map(([, token]) => token.light);
const files = {
  "manifest.json": `${JSON.stringify(manifest, null, 2)}\n`,
  "tokens.css": tokenizeCSS(),
  "theme.css": tailwindCSS(),
  "index.js": `// ${notice}\nexport const tokens = ${tokens};\nexport const productThemes = ${productThemes};\n`,
  "index.d.ts": `// ${notice}
export declare const tokens: ${tokens};
export type Theme = keyof typeof tokens;
export type TokenName = keyof typeof tokens.light;
export type IconSize = ${iconSizes.join(" | ")};
export declare const productThemes: ${productThemes};
export type ProductThemeName = keyof typeof productThemes;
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
