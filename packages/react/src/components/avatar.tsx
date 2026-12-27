"use client";

import { Avatar as Primitive } from "@base-ui/react/avatar";
import type { ComponentProps, ReactNode } from "react";
import { Popover } from "./popover.js";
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

export interface AvatarGroupProps extends Omit<ComponentProps<"fieldset">, "children"> {
  members: readonly (Pick<AvatarProps, "name" | "src" | "fallback"> & { id: string })[];
  max?: number;
  size?: AvatarProps["size"];
}
export function AvatarGroup({
  members,
  max = 3,
  size = "sm",
  className,
  "aria-label": label = "Members",
  ...props
}: AvatarGroupProps) {
  const count = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : 3;
  const extra = members.length - count;
  if (!members.length) return null;
  return (
    <fieldset className={cn("tact-avatars", className)} aria-label={label} {...props}>
      {members.slice(0, count).map(({ id, ...member }) => (
        <Avatar key={id} {...member} size={size} title={member.name} />
      ))}
      {extra > 0 && (
        <Popover
          title={label}
          trigger={
            <button
              type="button"
              className="tact-avatar"
              data-size={size}
              aria-label={`+${extra} · Show all ${members.length} members`}
            >
              +{extra}
            </button>
          }
        >
          <ul className="tact-members">
            {members.map(({ id, ...member }) => (
              <li key={id}>
                <Avatar {...member} size="sm" aria-hidden="true" />
                {member.name}
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </fieldset>
  );
}
