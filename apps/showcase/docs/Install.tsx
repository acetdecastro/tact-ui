import { Fragment } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@tact-ui/react";
import { version } from "../package.json";
import { Code } from "./Code";
import { installCommands } from "./snippets";

const installation = [
  {
    name: "React and agent skill",
    content: (
      <>
        <p>
          Run in your React 19 app alongside <code>package.json</code>.
        </p>
        <Code language="bash" label="Copy React install command">
          {installCommands.react}
        </Code>
        <p>Import the styles once in your entry file or Next.js root layout. The font is optional.</p>
        <Code label="Copy style imports">{`import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";`}</Code>
        <p>
          Commit <code>vendor/tact-ui/{version}/</code> with your manifest and lockfile.
        </p>
      </>
    ),
  },
  {
    name: "SwiftUI and agent skill",
    content: (
      <>
        <p>Run in your iOS project directory. Use Swift 6 and target iOS 16 or later.</p>
        <Code language="bash" label="Copy SwiftUI install command">
          {installCommands.swift}
        </Code>
        <p>
          In Xcode, add <code>Vendor/TactUI-{version}</code> as a local package. Link <code>TactUI</code>{" "}
          for controls and <code>TactTokens</code> for direct token access.
        </p>
      </>
    ),
  },
  {
    name: "Agent skill only",
    content: (
      <>
        <p>Already using tact-ui? Add the skill to either project without changing its dependencies.</p>
        <Code language="bash" label="Copy skill install command">
          {installCommands.skill}
        </Code>
        <p>
          The skill and offline examples live in <code>.agents/skills/tact-ui/</code>. Start a new
          session and ask <code>$tact-ui</code> to build a form.
        </p>
      </>
    ),
  },
];

export function Install({ compact = false }: { compact?: boolean }) {
  if (!compact) {
    return installation.map(({ name, content }) => (
      <Fragment key={name}>
        <h2>{name}</h2>
        {content}
      </Fragment>
    ));
  }
  return (
    <Accordion multiple hiddenUntilFound defaultValue={[installation[0].name]}>
      {installation.map(({ name, content }) => (
        <AccordionItem key={name} value={name}>
          <AccordionTrigger>{name}</AccordionTrigger>
          <AccordionPanel>{content}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
