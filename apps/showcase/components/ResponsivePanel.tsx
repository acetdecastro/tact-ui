"use client";

import { Dialog, Popover, type PopoverProps } from "@tact-ui/react";
import { useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";

const query = "(max-width: 44rem)";
let viewport: MediaQueryList | undefined;
function narrowScreen() {
  viewport ??= window.matchMedia(query);
  return viewport;
}
function subscribe(change: () => void) {
  const media = narrowScreen();
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function useNarrowLayout() {
  return useSyncExternalStore(
    subscribe,
    () => narrowScreen().matches,
    () => false,
  );
}

export type PanelControl = {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  mobileOpener: RefObject<HTMLButtonElement | null>;
};

type Props = Pick<
  PopoverProps,
  "trigger" | "title" | "description" | "children" | "align" | "className"
> &
  Partial<PanelControl> & { footer?: ReactNode };

// Keep the open state across rotation. The wide popover has its own anchor,
// while a menu-launched sheet returns focus to the persistent menu button.
export function ResponsivePanel({
  align,
  trigger,
  mobileOpener,
  className,
  footer,
  open,
  onOpenChange,
  ...content
}: Props) {
  const narrow = useNarrowLayout();
  const [visible, setVisible] = useState(false);
  const panel = {
    ...content,
    open: open ?? visible,
    onOpenChange(next: boolean) {
      if (open === undefined) setVisible(next);
      onOpenChange?.(next);
    },
  };
  return narrow ? (
    <Dialog
      {...panel}
      trigger={mobileOpener ? undefined : trigger}
      finalFocus={mobileOpener}
      footer={footer}
      className={className ? `record-sheet ${className}` : "record-sheet"}
    />
  ) : (
    <Popover {...panel} trigger={trigger} align={align} className={className} />
  );
}
