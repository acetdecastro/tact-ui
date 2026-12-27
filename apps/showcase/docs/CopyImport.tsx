"use client";
import { CheckIcon, CopyIcon, IconButton } from "@tact-ui/react";
import { useCopy } from "./Shared";

export function CopyImport({ name }: { name: string }) {
  const text = `import { ${name} } from "@tact-ui/react";`;
  const { copy, copied, failed } = useCopy(text);
  return (
    <>
      <IconButton
        size="sm"
        aria-label={`Copy ${name} import`}
        onClick={copy}
        alternate={{ when: copied, content: <CheckIcon size={16} /> }}
      >
        <CopyIcon size={16} />
      </IconButton>
      <span role="status" className={failed ? "col-span-full" : "sr-only"}>
        {copied ? `${name} copied` : failed ? text : ""}
      </span>
    </>
  );
}
