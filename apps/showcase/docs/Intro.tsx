import { GuideLink } from "./GuideLink";
import { ArrowUpRightIcon } from "@tact-ui/react";
import { Code } from "./Code";
import { version } from "../package.json";
import { RelayMark } from "../relay/RelayMark";
import { examples } from "./routes";

export function Examples() {
  return (
    <div className="guide-examples">
      {examples.map(([route, brand, type]) => (
        <GuideLink key={route} href={`/examples/${route}`}>
          {brand === "Relay" ? (
            <RelayMark />
          ) : (
            <svg aria-hidden="true" viewBox="0 0 48 34" fill="currentColor">
              {brand === "Folio" ? (
                <path d="M1 30 10 6Q14 2 28 7L19 30Q11 25 1 30M21 30 30 7Q34 5 47 4L39 27Q34 31 21 30" />
              ) : (
                <path d="M4 26 18 1H38L24 26ZM10 33 13 29H26L37 9H44L31 33Z" />
              )}
            </svg>
          )}
          <div>
            {brand}
            <span>{type}</span>
          </div>
          <ArrowUpRightIcon />
        </GuideLink>
      ))}
    </div>
  );
}

export function Install() {
  return (
    <>
      <p>From the tact-ui workspace, build and pack both local packages.</p>
      <Code language="bash">{`npm ci
npm run pack:local`}</Code>
      <p>
        Extract <code>artifacts/tact-ui-{version}.zip</code>. From the root of a React 19 app, run the
        installer using your extracted path.
      </p>
      <Code language="bash">{`node "/path/to/tact-ui-${version}/install.mjs"`}</Code>
      <p>
        Keep <code>vendor/tact-ui/{version}/</code> with the app and its npm lockfile. Import the styles
        once in your entry file or Next.js root layout. Include <code>fonts.css</code> for the same
        locally served Sunghyun Sans used here. Tailwind is optional.
      </p>
    </>
  );
}
