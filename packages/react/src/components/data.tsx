import type { ComponentProps, ReactNode, CSSProperties } from "react";
import { cn } from "../lib/utils.js";
import { Heading, Text } from "./layout.js";

export type TableAlignment = "start" | "center" | "end";
export function Table({
  stickyHeader,
  className,
  ...props
}: ComponentProps<"table"> & { stickyHeader?: boolean }) {
  return (
    <table
      data-sticky-header={stickyHeader || undefined}
      className={cn("tact-table", className)}
      {...props}
    />
  );
}
export function TableHeader(props: ComponentProps<"thead">) {
  return <thead {...props} />;
}
export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody {...props} />;
}
export function TableRow({ selected, ...props }: ComponentProps<"tr"> & { selected?: boolean }) {
  return <tr data-selected={selected || undefined} {...props} />;
}
export function TableHead({
  align,
  children,
  resizeHandle,
  ...props
}: Omit<ComponentProps<"th">, "align"> & { align?: TableAlignment; resizeHandle?: ReactNode }) {
  return (
    <th data-align={align} scope="col" {...props}>
      {children}
      {resizeHandle}
    </th>
  );
}
export function TableCell({
  align,
  ...props
}: Omit<ComponentProps<"td">, "align"> & { align?: TableAlignment }) {
  return <td data-align={align} {...props} />;
}

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  state?: "first-use" | "filtered" | "loading" | "unavailable";
  title: ReactNode;
  icon?: ReactNode;
  description?: ReactNode;
}
export function EmptyState({
  state = "first-use",
  icon,
  title,
  description,
  children,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-state={state}
      aria-busy={state === "loading" || undefined}
      role={state === "unavailable" ? "alert" : state === "filtered" ? "status" : undefined}
      className={cn("tact-empty", className)}
      {...props}
    >
      {icon ?? (state === "loading" ? <Skeleton width="7rem" shape="block" /> : null)}
      <Heading>{title}</Heading>
      {description != null && (
        <Text as="p" tone="secondary">
          {description}
        </Text>
      )}
      {children}
    </div>
  );
}
export interface SkeletonProps extends ComponentProps<"span"> {
  shape?: "text" | "circle" | "block";
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
}
export function Skeleton({ shape = "text", width, height, style, className, ...props }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      data-shape={shape}
      className={cn("tact-skeleton", className)}
      style={{ width, height, ...style }}
      {...props}
    />
  );
}

export * from "./table.js";

export interface TimelineItem {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
  time?: string;
  dateTime?: string;
}
export interface TimelineProps extends Omit<ComponentProps<"ol">, "children"> {
  items: readonly TimelineItem[];
}
export function Timeline({ items, className, ...props }: TimelineProps) {
  return (
    <ol className={cn("tact-timeline", className)} {...props}>
      {items.map(({ id, title, detail, time, dateTime }) => (
        <li key={id}>
          <div className="tact-event">
            <span>{title}</span>
            {time && (dateTime ? <time dateTime={dateTime}>{time}</time> : <span>{time}</span>)}
          </div>
          {detail != null && <div className="tact-event-detail">{detail}</div>}
        </li>
      ))}
    </ol>
  );
}
