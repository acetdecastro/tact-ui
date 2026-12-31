"use client";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, IconButton } from "@tact-ui/react";

export function useCopy(text: string) {
  const [result, setResult] = useState<{ text: string; copied: boolean } | null>(null);
  const attempt = useRef(0);
  useEffect(() => {
    if (!result) return;
    if (result.text !== text) {
      setResult(null);
      return;
    }
    // Leave manual copy instructions available until a retry or a new snippet.
    if (!result.copied) return;
    const timer = window.setTimeout(() => setResult(null), 2400);
    return () => window.clearTimeout(timer);
  }, [result, text]);

  async function copy() {
    const current = ++attempt.current;
    let copied: boolean;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
    // Clipboard writes can resolve out of order when the user clicks twice.
    if (current === attempt.current) setResult({ text, copied });
  }
  const success = result?.text === text ? result.copied : undefined;
  return { copy, copied: success === true, failed: success === false };
}

export function CopyCode({ text, label = "Copy code" }: { text: string; label?: string }) {
  const { copy, copied, failed } = useCopy(text);
  return (
    <>
      <IconButton
        size="sm"
        aria-label={label}
        onClick={copy}
        alternate={{ when: copied, content: <CheckIcon size={16} /> }}
      >
        <CopyIcon size={16} />
      </IconButton>
      <span role="status" data-copy-failed={failed || undefined}>
        {copied ? "Copied" : failed ? "Select the code and copy it manually." : ""}
      </span>
    </>
  );
}
