"use client";
import { scrollbarRef } from "../lib/scrollbar.js";
import { ContextMenu as Context } from "@base-ui/react/context-menu";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { useId, useState } from "react";
import { usePortalScope } from "../lib/scope.js";

type Command = {
  type?: "item";
  label: string;
  icon?: React.ReactNode;
  destructive?: boolean;
} & (
  | { onClick: () => void; disabled?: boolean; href?: never }
  | { href: string; onClick?: never; disabled?: never }
);

export type MenuItem = Command | { type: "separator" } | { type: "label"; label: string };

export interface MenuProps {
  trigger: React.ReactElement;
  items: readonly MenuItem[];
  align?: MenuPrimitive.Positioner.Props["align"];
  side?: MenuPrimitive.Positioner.Props["side"];
  sideOffset?: number;
}

function MenuCommand({ item }: { item: Command }) {
  const content = (
    <>
      {item.icon && (
        <span className="tact-menu-icon" aria-hidden="true">
          {item.icon}
        </span>
      )}
      {item.label}
    </>
  );
  const props = {
    className: "tact-option tact-menu-item",
    "data-destructive": item.destructive || undefined,
    label: item.label,
  };
  return item.href !== undefined ? (
    <MenuPrimitive.LinkItem {...props} href={item.href} closeOnClick>
      {content}
    </MenuPrimitive.LinkItem>
  ) : (
    <MenuPrimitive.Item {...props} disabled={item.disabled} onClick={item.onClick}>
      {content}
    </MenuPrimitive.Item>
  );
}

// Turn a label and its following commands into a named group. A separator ends the group.
function MenuContents({ items }: Pick<MenuProps, "items">) {
  const nodes: React.ReactNode[] = [];
  let label: string | undefined;
  let commands: React.ReactNode[] = [];
  function flush() {
    if (label && commands.length) {
      nodes.push(
        <MenuPrimitive.Group key={label}>
          <MenuPrimitive.GroupLabel className="tact-menu-label">{label}</MenuPrimitive.GroupLabel>
          {commands}
        </MenuPrimitive.Group>,
      );
    } else {
      nodes.push(...commands);
    }
    commands = [];
    label = undefined;
  }
  for (const item of items) {
    if (item.type === "separator") {
      flush();
      nodes.push(<MenuPrimitive.Separator className="tact-menu-separator" key={nodes.length} />);
    } else if (item.type === "label") {
      flush();
      label = item.label;
    } else {
      commands.push(<MenuCommand key={item.label} item={item} />);
    }
  }
  flush();
  return <>{nodes}</>;
}

export function Menu({ trigger, items, align = "end", side = "bottom", sideOffset = 6 }: MenuProps) {
  const { marker, container } = usePortalScope();
  return (
    <MenuPrimitive.Root>
      {marker}
      <MenuPrimitive.Trigger render={trigger} />
      <MenuPrimitive.Portal container={container}>
        <MenuPrimitive.Positioner
          className="tact-float"
          sideOffset={sideOffset}
          align={align}
          side={side}
        >
          <MenuPrimitive.Popup ref={scrollbarRef} className="tact-popup tact-scrollbar">
            <MenuContents items={items} />
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}

export type TooltipProviderProps = TooltipPrimitive.Provider.Props;
export function TooltipProvider(props: TooltipProviderProps) {
  return <TooltipPrimitive.Provider {...props} />;
}

export interface TooltipProps {
  children: React.ReactElement;
  content: string;
  side?: TooltipPrimitive.Positioner.Props["side"];
  sideOffset?: number;
}
export function Tooltip({ children, content, side, sideOffset = 6 }: TooltipProps) {
  const { marker, container } = usePortalScope();
  const [open, setOpen] = useState(false);
  const id = useId();
  // A shared menu trigger can receive another pointer enter while its popup is open.
  const trigger = children.props as React.AriaAttributes;
  const menuOpen = trigger["aria-haspopup"] === "menu" && String(trigger["aria-expanded"]) === "true";
  return (
    <TooltipPrimitive.Root open={open} onOpenChange={setOpen} disabled={menuOpen}>
      {marker}
      <TooltipPrimitive.Trigger aria-describedby={open ? id : undefined} render={children} />
      <TooltipPrimitive.Portal container={container}>
        <TooltipPrimitive.Positioner className="tact-float" side={side} sideOffset={sideOffset}>
          <TooltipPrimitive.Popup role="tooltip" id={id} className="tact-tooltip">
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export function ContextMenu({ trigger, items }: Pick<MenuProps, "trigger" | "items">) {
  const { marker, container } = usePortalScope();
  return (
    <Context.Root>
      {marker}
      <Context.Trigger render={trigger} />
      <Context.Portal container={container}>
        <Context.Positioner className="tact-float" collisionPadding={8}>
          <Context.Popup ref={scrollbarRef} className="tact-popup tact-scrollbar">
            <MenuContents items={items} />
          </Context.Popup>
        </Context.Positioner>
      </Context.Portal>
    </Context.Root>
  );
}
