// Product presets select existing roles. Keep them out of the flat token namespace.
export function resolveProducts(source, manifest) {
  const definitions = source.$extensions?.["org.tact-ui.products"];
  if (!definitions || !Object.keys(definitions).length) throw Error("Missing product themes");
  return Object.fromEntries(
    Object.entries(definitions).map(([id, preset]) => {
      function check(ok, key) {
        if (!ok) throw Error(`Invalid product ${key} at ${id}`);
      }
      check(/^[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*-v[1-9][0-9]*$/.test(id), "version");
      const { accent, typography, corners, density, motionScale } = preset;
      check(Object.keys(preset).length === 5, "definition");
      check(["serif", "sans", "rounded"].includes(typography), "typography");
      check(manifest[`corners.${corners}.control`]?.type === "dimension", "corners");
      check(["compact", "comfortable"].includes(density), "density");
      check(Number.isFinite(motionScale) && motionScale > 0 && motionScale <= 1, "motion scale");
      function color(mode) {
        const key = /^\{(palette\.[a-z0-9-]+)\}$/.exec(accent?.[mode])?.[1];
        check(manifest[key]?.type === "color", `${mode} accent`);
        return manifest[key][mode];
      }
      const pair = { light: color("light"), dark: color("dark") };
      check(Object.keys(accent).length === 2, "accents");
      return [id, { accent: pair, typography, corners, density, motionScale }];
    }),
  );
}

export function swiftProducts(products, swiftName) {
  const rows = Object.entries(products);
  const names = new Set();
  const cases = rows.map(([id]) => {
    const name = swiftName(id);
    if (names.has(name)) throw Error(`Duplicate Swift product name: ${name}`);
    names.add(name);
    return `        case ${name} = "${id}"`;
  });
  function property(name, type, fallback, getValue) {
    const values = rows.map(([id, preset]) => `            case .${swiftName(id)}: ${getValue(preset)}`);
    return `        public var ${name}: ${type} {
            switch self {
            case .standard: ${fallback}
${values.join("\n")}
            }
        }`;
  }
  return `    public enum ProductTheme: String, Sendable, CaseIterable {
        case standard
${cases.join("\n")}

${property("primaryBackground", "Appearance<UInt32>", "TactTokens.colorActionPrimaryBackground", ({ accent }) =>
  `.init(light: 0x${accent.light.slice(1)}, dark: 0x${accent.dark.slice(1)})`,
)}
        public var primaryForeground: Appearance<UInt32> { TactTokens.colorActionPrimaryForeground }

${property("corners", "Corners", ".round", ({ corners }) => `.${corners}`)}
${property("rowGap", "CGFloat", "TactTokens.densityComfortableRowGap", ({ density }) =>
  `TactTokens.${swiftName(`density.${density}.row.gap`)}`,
)}
${property("motionScale", "Double", "1", ({ motionScale }) => motionScale)}
        public var durationPress: Double { TactTokens.durationPress * motionScale }
        public var durationSelection: Double { TactTokens.durationSelection * motionScale }
        public var durationTransition: Double { TactTokens.durationTransition * motionScale }
        public var durationGesture: Double { TactTokens.durationGesture * motionScale }

        #if canImport(SwiftUI)
        @available(iOS 13, macOS 10.15, tvOS 13, watchOS 6, *)
${property("fontDesign", "Font.Design", ".default", ({ typography }) =>
  typography === "sans" ? ".default" : `.${typography}`,
)}
        #endif
    }`;
}
