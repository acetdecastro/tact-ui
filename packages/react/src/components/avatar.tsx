"use client";

import { Avatar as Primitive } from "@base-ui/react/avatar";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/utils.js";

export interface AvatarProps extends Omit<ComponentProps<"span">, "children"> {
  name: string;
  src?: string;
  fallback?: ReactNode;
  size?: "sm" | "md" | "lg";
}

function initials(name: string) {
  return name
    .normalize()
    .split(/\s+/, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}

export function Avatar({ name, src, fallback, size = "md", className, ...props }: AvatarProps) {
  const label = name.trim();
  return (
    <Primitive.Root
      role="img"
      aria-label={label || "Unknown"}
      data-slot="avatar"
      data-size={size}
      className={cn("tact-avatar", className)}
      {...props}
    >
      {src && <Primitive.Image key={src} src={src} alt="" className="tact-avatar-image" />}
      <Primitive.Fallback>{fallback ?? (label ? initials(label) : "?")}</Primitive.Fallback>
    </Primitive.Root>
  );
}
