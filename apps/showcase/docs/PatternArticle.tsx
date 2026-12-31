import { CopyCode } from "./Shared";
import { GuideLink } from "./GuideLink";
import { Preview } from "./Preview";
import { patterns } from "./patterns";
import { type PatternName, patternFiles } from "./routes";
import { exampleCode } from "./source";

export async function PatternArticle({ name }: { name: PatternName }) {
  const file = patternFiles[name];
  const source = await exampleCode(file);
  const { description, usage } = patterns[name];
  return (
    <article className="guide-article">
      <p className="guide-eyebrow">Patterns</p>
      <h1 id="main" tabIndex={-1}>
        {name}
      </h1>
      <p className="guide-lead">{description}</p>
      <Preview name={file} />
      <h2>Use in your app</h2>
      <p>{usage}</p>
      <p>
        After <GuideLink href="/docs/installation">installing tact-ui</GuideLink>, copy this file and
        replace the example data with your own.
      </p>
      {/* Whole files stay searchable without shipping hundreds of highlighting spans in the route payload. */}
      <div className="guide-code">
        <details>
          <summary className="cursor-pointer py-4 pl-4 pr-14 text-tact-label font-medium [overflow-wrap:anywhere]">
            View {file}.tsx
          </summary>
          <pre>
            <code>{source}</code>
          </pre>
        </details>
        <CopyCode text={source} />
      </div>
    </article>
  );
}
