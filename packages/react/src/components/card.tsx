import type { ComponentProps } from "react";
import { cn } from "../lib/utils.js";

type DivProps = ComponentProps<"div">;

export interface CardProps extends DivProps {
  size?: "default" | "sm";
}

export function Card({ className, size = "default", ...props }: CardProps) {
  return <div data-slot="card" data-size={size} className={cn("tact-card", className)} {...props} />;
}

export function CardHeader({ className, ...props }: DivProps) {
  return <div data-slot="card-header" className={cn("tact-card-header", className)} {...props} />;
}

export function CardTitle({ className, ...props }: DivProps) {
  return <div data-slot="card-title" className={cn("tact-card-title", className)} {...props} />;
}

export function CardDescription({ className, ...props }: DivProps) {
  return (
    <div data-slot="card-description" className={cn("tact-card-description", className)} {...props} />
  );
}

export function CardAction({ className, ...props }: DivProps) {
  return <div data-slot="card-action" className={cn("tact-card-action", className)} {...props} />;
}

export function CardContent({ className, ...props }: DivProps) {
  return <div data-slot="card-content" className={cn("tact-card-content", className)} {...props} />;
}

export function CardFooter({ className, ...props }: DivProps) {
  return <div data-slot="card-footer" className={cn("tact-card-footer", className)} {...props} />;
}
