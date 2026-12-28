import type { ComponentProps, ReactNode } from "react";
import { ChevronRightIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
export function Breadcrumbs({
  items,
  "aria-label": label = "Breadcrumb",
  className,
  ...props
}: Omit<ComponentProps<"nav">, "children"> & { items: readonly ReactNode[] }) {
  return (
    <nav aria-label={label} className={cn("tact-crumbs", className)} {...props}>
      <ol>
        {items.map((item, index) => (
          <li
            key={String(index) + String(item)}
            aria-current={index === items.length - 1 ? "page" : undefined}
          >
            {index > 0 && <ChevronRightIcon size={16} />}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Sidebar({
  collapsed = false,
  className,
  ...props
}: ComponentProps<"aside"> & { collapsed?: boolean }) {
  return (
    <aside
      data-collapsed={collapsed}
      className={cn("tact-sidebar tact-scrollbar", className)}
      {...props}
    />
  );
}
