import { Preview } from "./Preview";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@tact-ui/react";
import { Code } from "./Code";
import { guides } from "./registry";
export function ComponentArticle({ name, code }: { name: string; code: string }) {
  const { group, description, usage, accessibility, props, anatomy, states } = guides[name];
  return (
    <article className="guide-article">
      <p className="guide-eyebrow">{group}</p>
      <h1 id="main" tabIndex={-1}>
        {name}
      </h1>
      <p className="guide-lead">{description}</p>
      <Preview name={name} />
      <p>{states}</p>
      <h2>Usage</h2>
      <p>{usage}</p>
      <Code>{code}</Code>
      <h2 id="props" tabIndex={-1}>
        Props
      </h2>
      <p>{anatomy}</p>
      <dl className="sm:hidden divide-y divide-tact-border-subtle">
        {props.map(([prop, type, detail]) => (
          <div key={prop} className="py-tact-4">
            <dt className="font-medium">{prop}</dt>
            <dd className="mt-tact-1 text-tact-label text-tact-text-secondary">
              <code className="[overflow-wrap:anywhere]">{type}</code>
            </dd>
            <dd className="mt-tact-2 text-tact-label">{detail}</dd>
          </div>
        ))}
      </dl>
      <Table className="max-sm:hidden" aria-label={`${name} props`}>
        <TableHeader>
          <TableRow>
            <TableHead>Prop</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map(([prop, type, detail]) => (
            <TableRow key={prop}>
              <TableHead scope="row">{prop}</TableHead>
              <TableCell>
                <code>{type}</code>
              </TableCell>
              <TableCell>{detail}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <h2>Accessibility</h2>
      <p>{accessibility}</p>
    </article>
  );
}
