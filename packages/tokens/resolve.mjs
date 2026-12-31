// The input subset is documented in README.md. Units here describe the neutral
// manifest. Only the web adapter knows about rem, font fallbacks or selectors.
const units = {
  color: "sRGB",
  fontFamily: null,
  dimension: "logical",
  duration: "ms",
  fontWeight: null,
  number: null,
  cubicBezier: null,
  shadow: "logical",
};

function requireToken(condition, message) {
  if (!condition) throw new Error(message);
}

// Keep the portable #RRGGBB contract. Composite the translucent thumb on each
// canvas, then mix with opaque black in sRGB. Round once at the end.
function scrollbarColor(read, mode, state) {
  function fraction(name) {
    const value = read(`scrollbar.${name}`, "number");
    requireToken(value >= 0 && value <= 1, `Invalid scrollbar.${name}`);
    return value;
  }
  const opacity = fraction("opacity");
  const black = state === "thumb" ? 0 : fraction(`${state}-black`);
  const foreground = read(`theme.${mode}.color.text.primary`, "color");
  const canvas = read(`theme.${mode}.color.canvas`, "color");
  const channels = [1, 3, 5].map((i) => {
    const channel = (hex) => Number.parseInt(hex.slice(i, i + 2), 16);
    const thumb = channel(foreground) * opacity + channel(canvas) * (1 - opacity);
    return Math.round(thumb * (1 - black))
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

function readLiteral(name, type, value) {
  const check = (ok) => requireToken(ok, `Invalid ${type} at ${name}`);
  const isFraction = (n) => Number.isFinite(n) && n >= 0 && n <= 1;
  const number = (v, unit) => {
    check(v?.unit === unit && Number.isFinite(v.value) && v.value >= 0);
    return v.value;
  };
  const color = (v) => {
    check(
      v?.colorSpace === "srgb" &&
        Array.isArray(v.components) &&
        v.components.length === 3 &&
        v.components.every(isFraction),
    );
    return `#${v.components
      .map((n) =>
        Math.round(n * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  };
  switch (type) {
    case "color":
      check((value?.alpha ?? 1) === 1);
      return color(value);
    case "dimension":
      return number(value, "px");
    case "duration":
      return number(value, "ms");
    case "fontWeight":
      check(Number.isFinite(value) && value >= 1 && value <= 1000);
      return value;
    case "fontFamily":
      check(typeof value === "string" && /^[A-Za-z][\w -]*$/.test(value));
      return value;
    case "number":
      check(Number.isFinite(value));
      return value;
    case "cubicBezier":
      check(
        Array.isArray(value) &&
          value.length === 4 &&
          value.every(Number.isFinite) &&
          isFraction(value[0]) &&
          isFraction(value[2]),
      );
      return value;
    case "shadow":
      check(isFraction(value?.color?.alpha));
      return {
        color: color(value.color),
        alpha: value.color.alpha,
        offsetX: number(value.offsetX, "px"),
        offsetY: number(value.offsetY, "px"),
        blur: number(value.blur, "px"),
        spread: number(value.spread, "px"),
      };
    default:
      throw new Error(`Unsupported token type ${type} at ${name}`);
  }
}

function flatten(node, path = [], inheritedType, leaves = new Map()) {
  const name = path.join(".");
  requireToken(
    node && typeof node === "object" && !Array.isArray(node),
    `Invalid token group at ${name}`,
  );
  const type = node.$type ?? inheritedType;
  const children = Object.keys(node).filter(
    (key) =>
      !["$type", "$description", "$value"].includes(key) && (path.length || key !== "$extensions"),
  );
  if ("$value" in node) {
    requireToken(
      name && !children.length && Object.hasOwn(units, type),
      `Invalid token or type at ${name}`,
    );
    leaves.set(name, { type, value: node.$value });
  } else {
    requireToken(children.length, `Empty token group at ${name}`);
    for (const key of children) {
      requireToken(
        key === "$root"
          ? path.length && node[key]?.$value !== undefined
          : /^[a-z0-9]+(-[a-z0-9]+)*$/.test(key),
        `Invalid name ${key}`,
      );
      flatten(node[key], [...path, key], type, leaves);
    }
  }
  return leaves;
}

export function resolve(source) {
  const leaves = flatten(source);
  // Keep existing theme aliases usable, including cycle and name checks.
  for (const mode of ["light", "dark"]) {
    for (const state of ["thumb", "hover", "pressed"]) {
      const path = `theme.${mode}.color.scrollbar.${state}`;
      requireToken(!leaves.has(path), `Duplicate derived color ${path}`);
      leaves.set(path, { type: "color", derive: () => scrollbarColor(read, mode, state) });
    }
  }
  const visiting = new Set();
  const resolved = new Map();
  function read(name, expectedType) {
    const leaf = leaves.get(name);
    requireToken(leaf, `Missing reference ${name}`);
    requireToken(!visiting.has(name), `Alias cycle at ${name}`);
    if (expectedType)
      requireToken(leaf.type === expectedType, `Incompatible type at ${name}, expected ${expectedType}`);
    if (resolved.has(name)) return resolved.get(name);
    visiting.add(name);
    const { type, value } = leaf;
    const alias = typeof value === "string" && value.match(/^\{([^{}]+)\}$/);
    const result = leaf.derive
      ? leaf.derive()
      : alias
        ? read(alias[1], type)
        : readLiteral(name, type, value);
    visiting.delete(name);
    resolved.set(name, result);
    return result;
  }

  const manifest = {};
  const seen = new Set();
  function register(name) {
    const cssName = name.replaceAll(".", "-");
    requireToken(!seen.has(cssName), `Duplicate output name ${cssName}`);
    seen.add(cssName);
  }
  for (const [path, { type }] of leaves) {
    const name = path.replace(/^theme\.(light|dark)\./, "").replace(/\.\$root$/, "");
    if (path.startsWith("theme.")) {
      requireToken(/^theme\.(light|dark)\./.test(path), `Unknown theme ${path}`);
      const other = path.replace(/^theme\.(light|dark)/, (_, mode) =>
        mode === "dark" ? "theme.light" : "theme.dark",
      );
      requireToken(leaves.has(other), `Incomplete themes, missing ${other}`);
      requireToken(leaves.get(other).type === type, `Incompatible theme types for ${name}`);
      if (path.startsWith("theme.dark.")) continue;
    }
    if (path.startsWith("density.")) {
      const [, mode, ...parts] = path.split(".");
      requireToken(["compact", "comfortable"].includes(mode), `Unknown density ${path}`);
      const other = mode === "compact" ? "comfortable" : "compact";
      const role = parts.join(".");
      requireToken(
        leaves.get(`density.${other}.${role}`)?.type === type,
        `Incomplete densities for ${role}`,
      );
      if (mode === "comfortable") register(role);
    }
    register(name);
    manifest[name] = {
      type,
      unit: units[type],
      light: read(path),
      dark: read(path.replace(/^theme\.light\./, "theme.dark.")),
    };
    if (/^icon\.\d+$/.test(name)) {
      requireToken(
        name === `icon.${manifest[name].light}` && type === "dimension",
        `Invalid icon size ${name}`,
      );
    }
  }
  requireToken(manifest["color.canvas"], "Incomplete themes, missing color.canvas");
  const control = manifest["icon.control"]?.light;
  requireToken(
    manifest[`icon.${control}`]?.light === control && control > 0,
    "Unknown control icon size",
  );
  requireToken(manifest["icon.stroke"]?.light > 0, "Invalid line stroke");
  return manifest;
}
