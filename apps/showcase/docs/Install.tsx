import { Fragment } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@tact-ui/react";
import { version } from "../package.json";
import { Code } from "./Code";

const installation = [
  {
    name: "Build the local packages",
    content: (
      <>
        <p>Run these commands in the tact-ui workspace.</p>
        <Code language="bash" label="Copy build commands">
          {"npm ci\nnpm run pack:local"}
        </Code>
      </>
    ),
  },
  {
    name: "Install in your React app",
    content: (
      <>
        <p>
          From your React app, point npx at the CLI archive in <code>artifacts/</code>. Keep the{" "}
          <code>file:</code> prefix. Add <code>--skill</code> to install the project skill and offline
          examples for your coding agent.
        </p>
        <Code language="bash" label="Copy npx command">
          {`npx --yes "file:/path/to/tact-ui-cli-${version}.tgz" init`}
        </Code>
        <p>
          If you have the web ZIP instead, extract <code>tact-ui-{version}.zip</code> and use the
          installer inside it.
        </p>
        <Code
          language="bash"
          label="Copy installer command"
        >{`node "/path/to/tact-ui-${version}/install.mjs"`}</Code>
        <p>
          Keep <code>vendor/tact-ui/{version}/</code> with the app and its npm lockfile.
        </p>
      </>
    ),
  },
  {
    name: "Import the styles",
    content: (
      <>
        <p>
          Import the styles once in your entry file or Next.js root layout. Include{" "}
          <code>fonts.css</code> for the same locally served Sunghyun Sans used here. Tailwind is
          optional.
        </p>
        <Code label="Copy style imports">{`import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";`}</Code>
      </>
    ),
  },
];

export function Install({ steps = false }: { steps?: boolean }) {
  if (!steps) return installation.map(({ name, content }) => <Fragment key={name}>{content}</Fragment>);
  return (
    <Accordion multiple hiddenUntilFound defaultValue={[installation[0].name]}>
      {installation.map(({ name, content }, index) => (
        <AccordionItem key={name} value={name}>
          <AccordionTrigger>
            {index + 1}. {name}
          </AccordionTrigger>
          <AccordionPanel>{content}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
