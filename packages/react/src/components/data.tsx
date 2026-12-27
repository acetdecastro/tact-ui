import type { ComponentProps, ReactNode, CSSProperties } from "react";
import { cn } from "../lib/utils.js";
import { Heading, Text } from "./layout.js";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table className={cn("tact-table", className)} {...props} />;
}
export function TableHeader(props: ComponentProps<"thead">) {
  return <thead {...props} />;
}
export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody {...props} />;
}
export function TableRow(props: ComponentProps<"tr">) {
  return <tr {...props} />;
}
export function TableHead(props: ComponentProps<"th">) {
  return <th scope="col" {...props} />;
}
export function TableCell(props: ComponentProps<"td">) {
  return <td {...props} />;
}

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  icon?: ReactNode;
  description?: ReactNode;
}
export function EmptyState({
  icon,
  title,
  description,
  children,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div className={cn("tact-empty", className)} {...props}>
      {icon}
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
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
}
export function Skeleton({ width, height, style, className, ...props }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("tact-skeleton", className)}
      style={{ width, height, ...style }}
      {...props}
    />
  );
}

export * from "./table.js";
