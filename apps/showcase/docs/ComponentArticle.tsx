"use client";
import { useState } from "react";
import {
  Button,
  Heading,
  IconButton,
  RotateCcwIcon,
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@tact-ui/react";
import { Code } from "./Shared";
import { components } from "./Components";
export function ComponentArticle({ name, code }: { name: string; code: string }) {
  const [compact, setCompact] = useState(false);
  const [key, reset] = useState(0);
  const { group, description, Preview, usage, accessibility, props, anatomy, states } = components[name];
  return (
    <article className="guide-article">
      <p className="guide-eyebrow">{group}</p>
      <h1>{name}</h1>
      <p className="guide-lead">{description}</p>
      <div className="guide-preview-tools">
        <Heading>Preview</Heading>
        <Button size="sm" variant="ghost" aria-pressed={compact} onClick={() => setCompact(!compact)}>
          Compact
        </Button>
        <IconButton size="sm" aria-label="Reset example" onClick={() => reset(key + 1)}>
          <RotateCcwIcon size={16} />
        </IconButton>
      </div>
      <div className="guide-preview" data-tact-density={compact ? "compact" : "comfortable"}>
        <Preview key={key} />
      </div>
      <p>{states}</p>
      <h2>Usage</h2>
      <p>{usage}</p>
      <Code>{code}</Code>
      <h2>Props</h2>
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
