"use client";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "../lib/utils.js";

export interface ButtonProps extends Omit<React.ComponentProps<typeof ButtonPrimitive>, "className"> {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  /** Both labels contribute to the button's size. Only the active one is announced. */
  alternate?: { when: boolean; content: React.ReactNode };
  className?: string;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  disabled,
  loading,
  alternate,
  children,
  ...props
}: ButtonProps) {
  const showAlternate = alternate?.when && !loading;
  const content = (
    <>
      {loading && <span className="tact-spinner" aria-hidden="true" />}
      {children}
    </>
  );
  return (
    <ButtonPrimitive
      {...props}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      disabled={loading || disabled}
      className={cn("tact-button", className)}
    >
      {alternate ? (
        <span className="tact-button-swap">
          <span aria-hidden={showAlternate}>{content}</span>
          <span aria-hidden={!showAlternate}>{alternate.content}</span>
        </span>
      ) : (
        content
      )}
    </ButtonPrimitive>
  );
}
export interface IconButtonProps extends ButtonProps {
  "aria-label": string;
}
export function IconButton({ variant = "ghost", className, ...props }: IconButtonProps) {
  return <Button variant={variant} className={cn("tact-icon-button", className)} {...props} />;
}
