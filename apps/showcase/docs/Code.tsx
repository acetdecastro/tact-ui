import type { ReactNode } from "react";
import { refractor } from "refractor/core";
import bash from "refractor/bash";
import css from "refractor/css";
import swift from "refractor/swift";
import tsx from "refractor/tsx";
import { CopyCode } from "./Shared";

for (const grammar of [tsx, css, bash, swift]) refractor.register(grammar);

// Render text through React, including live values from the theme customizer.
function tokens(nodes: ReturnType<typeof refractor.highlight>["children"]): ReactNode {
  return nodes.map((node, index) => {
    if (node.type === "text") return node.value;
    if (node.type !== "element") return null;
    const classes = node.properties.className;
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: stateless spans have no persistent identity
      <span key={index} className={Array.isArray(classes) ? classes.join(" ") : undefined}>
        {tokens(node.children)}
      </span>
    );
  });
}

export function Code({
  children,
  label,
  language = "tsx",
}: {
  children: string;
  label?: string;
  language?: "tsx" | "css" | "bash" | "swift";
}) {
  return (
    <div className="guide-code">
      <pre>
        <code>{tokens(refractor.highlight(children, language).children)}</code>
      </pre>
      <CopyCode text={children} label={label} />
    </div>
  );
}
