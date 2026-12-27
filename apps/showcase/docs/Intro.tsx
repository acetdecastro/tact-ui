import Link from "next/link";
import { ArrowUpRightIcon } from "@tact-ui/react";
import { Code } from "./Shared";
import { examples } from "./routes";

export function Examples() {
  return (
    <div className="guide-examples">
      {examples.map(([route, brand, type]) => (
        <Link key={route} href={`/examples/${route}`}>
          <svg aria-hidden="true" viewBox="0 0 48 34" fill="currentColor">
            {brand === "Folio" ? (
              <path d="M1 30 10 6Q14 2 28 7L19 30Q11 25 1 30M21 30 30 7Q34 5 47 4L39 27Q34 31 21 30" />
            ) : (
              <path d="M4 26 18 1H38L24 26ZM10 33 13 29H26L37 9H44L31 33Z" />
            )}
          </svg>
          <div>
            {brand}
            <span>{type}</span>
          </div>
          <ArrowUpRightIcon />
        </Link>
      ))}
    </div>
  );
}
export const exampleCode = `import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import { Button, Metric, Stack } from "@tact-ui/react";

export default function Example() {
  return (
    <Stack gap="lg">
      <Metric label="Total revenue" value="₱126,000.00" />
      <Button>New invoice</Button>
    </Stack>
  );
}`;
export function Install() {
  return (
    <>
      <p>From the tact-ui workspace, build and pack both local packages.</p>
      <Code>{`npm ci
npm run pack:local`}</Code>
      <p>
        Copy the two tarballs from the artifacts directory to your React 19 app. Install them together so
        npm can resolve the local token dependency.
      </p>
      <Code>{`npm install ./tact-ui-tokens-0.1.0.tgz ./tact-ui-react-0.1.0.tgz`}</Code>
      <p>
        Import the styles once in your entry file or Next.js root layout. Include <code>fonts.css</code>{" "}
        for the same locally served Sunghyun Sans used here. Tailwind is optional.
      </p>
    </>
  );
}
