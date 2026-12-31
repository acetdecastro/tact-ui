import type { ProductThemeName } from "@tact-ui/tokens";
import { createElement } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/utils.js";

type DivProps = ComponentProps<"div">;
export type TactCorners = "sharp" | "crisp" | "round" | "soft";
export interface TactProviderProps extends DivProps {
  corners?: TactCorners;
  product?: ProductThemeName;
}

/** Scope product defaults and corner geometry, including portalled overlays. */
export function TactProvider({ corners, product, ...props }: TactProviderProps) {
  return <div data-tact-corners={corners} data-tact-product={product} {...props} />;
}

export interface ContainerProps extends DivProps {
  size?: "sm" | "md" | "lg";
}
export function Container({ size = "md", className, ...props }: ContainerProps) {
  return <div data-size={size} className={cn("tact-container", className)} {...props} />;
}
export interface StackProps extends DivProps {
  gap?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
}
export function Stack({ gap = "md", className, ...props }: StackProps) {
  return <div data-gap={gap} className={cn("tact-stack", className)} {...props} />;
}
export function Inline({ gap = "md", className, ...props }: StackProps) {
  return <div data-gap={gap} className={cn("tact-inline", className)} {...props} />;
}
export function Divider({ className, ...props }: ComponentProps<"hr">) {
  return <hr className={cn("tact-divider", className)} {...props} />;
}

export type TextProps = ComponentProps<"span"> & {
  as?: "p" | "span" | "small";
  size?: "caption" | "label" | "body";
  tone?: "primary" | "secondary" | "muted";
};
export function Text({
  as: Tag = "span",
  size = "body",
  tone = "primary",
  className,
  ...props
}: TextProps): React.JSX.Element {
  return createElement(Tag, {
    "data-size": size,
    "data-tone": tone,
    className: cn("tact-text", className),
    ...props,
  });
}
export interface HeadingProps extends ComponentProps<"h2"> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  size?: "section" | "title" | "display";
}
export function Heading({ level = 2, size = "section", className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag data-size={size} className={cn("tact-heading", className)} {...props} />;
}
export interface MetricProps extends Omit<DivProps, "children"> {
  label: ReactNode;
  value: ReactNode;
}
export function Metric({ label, value, className, ...props }: MetricProps) {
  return (
    <div className={cn("tact-metric", className)} {...props}>
      <div className="tact-metric-label">{label}</div>
      <div className="tact-metric-value">{value}</div>
    </div>
  );
}
export interface ListRowProps extends Omit<DivProps, "title" | "children"> {
  title: ReactNode;
  leading?: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
}
export function ListRow({ title, leading, description, trailing, className, ...props }: ListRowProps) {
  return (
    <div className={cn("tact-row", className)} {...props}>
      {leading}
      <div className="tact-row-copy">
        <div>{title}</div>
        {description != null && (
          <Text as="p" size="label" tone="secondary">
            {description}
          </Text>
        )}
      </div>
      {trailing}
    </div>
  );
}
export interface StatusProps extends ComponentProps<"span"> {
  tone?: "success" | "warning" | "error" | "information" | "neutral";
}
export function Status({ tone = "neutral", className, ...props }: StatusProps) {
  return <span data-tone={tone} className={cn("tact-status", className)} {...props} />;
}
export function Label({ className, htmlFor, children, ...props }: ComponentProps<"label">) {
  return (
    <label htmlFor={htmlFor} className={cn("tact-label", className)} {...props}>
      {children}
    </label>
  );
}
export function Link({ className, href, ...props }: ComponentProps<"a"> & { href: string }) {
  return <a className={cn("tact-link", className)} href={href} {...props} />;
}
