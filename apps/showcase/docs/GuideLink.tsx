"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

type GuideLinkProps = Omit<ComponentProps<typeof Link>, "prefetch" | "onMouseEnter" | "onFocus">;

// A directory can expose dozens of routes at once. Warm just the link the
// reader is pointing at or tabbing to, including when its href changes.
export function GuideLink({ href, ...props }: GuideLinkProps) {
  const [target, setTarget] = useState<typeof href>();
  return (
    <Link
      {...props}
      href={href}
      prefetch={target === href ? null : false}
      onMouseEnter={() => setTarget(href)}
      onFocus={() => setTarget(href)}
    />
  );
}
