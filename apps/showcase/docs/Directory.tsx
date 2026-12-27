import * as icons from "@tact-ui/react/icons";
import manifest from "@tact-ui/tokens/manifest.json";
import { CopyImport } from "./CopyImport";

export function IconDirectory() {
  return (
    <>
      <h2>Icon directory</h2>
      <p>Use search to jump to a glyph. Copy its named import to keep the rest out of your bundle.</p>
      <ul className="guide-icons">
        {Object.entries(icons)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([name, Glyph]) => (
            <li key={name} id={name} tabIndex={-1}>
              <Glyph size={24} />
              <span>{name}</span>
              <CopyImport name={name} />
            </li>
          ))}
      </ul>
    </>
  );
}

type Token = (typeof manifest)[keyof typeof manifest];
function valueLabel(value: Token["light"] | Token["dark"], unit: Token["unit"]) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object")
    return `${value.offsetX} ${value.offsetY} ${value.blur} ${value.spread} · ${value.color} at ${Math.round(value.alpha * 100)}%`;
  if (unit === "ms") return `${value}ms`;
  return String(value);
}

export function TokenDirectory() {
  return (
    <>
      <h2>Token directory</h2>
      <p>
        Each role lists its CSS variable and resolved value. Dimensions use logical units. Where values
        differ, light comes first, followed by dark.
      </p>
      <dl className="guide-tokens">
        {Object.entries(manifest).map(([name, { light, dark, unit, type }]) => {
          const values = new Set([valueLabel(light, unit), valueLabel(dark, unit)]);
          return (
            <div key={name} id={name} tabIndex={-1}>
              <dt>
                {name}
                <code>--tact-{name.replaceAll(".", "-")}</code>
              </dt>
              <dd>
                {Array.from(values, (value) => (
                  <span key={value}>
                    {type === "color" && <i aria-hidden="true" style={{ background: value }} />}
                    {value}
                  </span>
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
