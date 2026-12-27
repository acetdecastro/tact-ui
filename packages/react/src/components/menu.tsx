"use client";
import { useId, useState } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
export interface MenuProps {
  trigger: React.ReactElement;
  items: readonly { label: string; onClick: () => void; disabled?: boolean }[];
}
export function Menu({ trigger, items }: MenuProps) {
  const { marker, container } = usePortalScope();
  return (
    <MenuPrimitive.Root>
      {marker}
      <MenuPrimitive.Trigger render={trigger} />
      <MenuPrimitive.Portal container={container}>
        <MenuPrimitive.Positioner className="tact-float" sideOffset={6} align="end">
          <MenuPrimitive.Popup ref={scrollbarRef} className="tact-popup tact-scrollbar">
            {items.map((item) => (
              <MenuPrimitive.Item
                key={item.label}
                className="tact-option"
                disabled={item.disabled}
                onClick={item.onClick}
              >
                {item.label}
              </MenuPrimitive.Item>
            ))}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
export interface TooltipProps {
  children: React.ReactElement;
  content: string;
}
export function Tooltip({ children, content }: TooltipProps) {
  const { marker, container } = usePortalScope();
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root open={open} onOpenChange={setOpen}>
        {marker}
        <TooltipPrimitive.Trigger aria-describedby={open ? id : undefined} render={children} />
        <TooltipPrimitive.Portal container={container}>
          <TooltipPrimitive.Positioner className="tact-float" sideOffset={6}>
            <TooltipPrimitive.Popup role="tooltip" id={id} className="tact-tooltip">
              {content}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
