"use client";
import { scrollbarRef } from "../lib/scrollbar.js";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { usePortalScope } from "../lib/scope.js";
import { cn } from "../lib/utils.js";
import { backdropRef, PanelContent, type DialogProps } from "./dialog.js";
export interface DrawerProps extends DialogProps {
  side?: "left" | "right";
}

export function Drawer({
  trigger,
  title,
  description,
  children,
  footer,
  className,
  initialFocus,
  finalFocus,
  side = "right",
  size = "md",
  ...root
}: DrawerProps) {
  const { marker, container } = usePortalScope();
  return (
    <DrawerPrimitive.Root {...root} swipeDirection={side}>
      {marker}
      {trigger && <DrawerPrimitive.Trigger render={trigger} />}
      <DrawerPrimitive.Portal container={container}>
        <DrawerPrimitive.Backdrop ref={backdropRef} className="tact-backdrop tact-drawer-backdrop" />
        <DrawerPrimitive.Viewport className="tact-drawer-viewport">
          <DrawerPrimitive.Popup
            ref={scrollbarRef}
            render={(props, state) => <div {...props} inert={!state.open} />}
            className={cn("tact-dialog tact-drawer tact-scrollbar", className)}
            data-size={size}
            initialFocus={initialFocus}
            finalFocus={finalFocus}
          >
            <DrawerPrimitive.Content className="tact-drawer-content">
              <PanelContent title={title} description={description} footer={footer}>
                {children}
              </PanelContent>
            </DrawerPrimitive.Content>
          </DrawerPrimitive.Popup>
        </DrawerPrimitive.Viewport>
      </DrawerPrimitive.Portal>
    </DrawerPrimitive.Root>
  );
}
