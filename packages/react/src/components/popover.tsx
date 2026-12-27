"use client";

import { Popover as Primitive } from "@base-ui/react/popover";
import { XIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
import { cn } from "../lib/utils.js";
import { Button, type ButtonProps, IconButton } from "./button.js";

export interface PopoverProps
  extends Pick<Primitive.Root.Props, "open" | "defaultOpen" | "onOpenChange">,
    Pick<Primitive.Positioner.Props, "align" | "side" | "sideOffset">,
    Pick<Primitive.Popup.Props, "initialFocus" | "finalFocus"> {
  trigger: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}

export type PopoverCloseProps = Omit<ButtonProps, "nativeButton" | "type" | "render">;

export function PopoverClose({ variant = "secondary", ...props }: PopoverCloseProps) {
  return (
    <Primitive.Close
      disabled={props.disabled || props.loading}
      render={<Button {...props} type="button" variant={variant} />}
    />
  );
}

export function Popover({
  trigger,
  title,
  description,
  children,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  initialFocus,
  finalFocus,
  className,
  ref,
  ...root
}: PopoverProps) {
  const { marker, container } = usePortalScope();
  return (
    <Primitive.Root {...root} modal={false}>
      {marker}
      <Primitive.Trigger render={trigger} />
      <Primitive.Portal container={container}>
        <Primitive.Positioner
          className="tact-float"
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={12}
          render={(props, state) => <div {...props} inert={!state.open} />}
        >
          <Primitive.Popup
            ref={ref}
            render={<div ref={scrollbarRef} />}
            className={cn("tact-popup tact-popover tact-scrollbar", className)}
            initialFocus={initialFocus}
            finalFocus={finalFocus}
          >
            <div className="tact-dialog-head">
              <Primitive.Title className="tact-dialog-title">{title}</Primitive.Title>
              <Primitive.Close render={<IconButton size="sm" aria-label="Close" />}>
                <XIcon size={16} />
              </Primitive.Close>
            </div>
            {description && (
              <Primitive.Description className="tact-description">{description}</Primitive.Description>
            )}
            {children}
          </Primitive.Popup>
        </Primitive.Positioner>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
