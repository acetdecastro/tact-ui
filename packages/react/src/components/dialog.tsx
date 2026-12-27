"use client";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
import { cn } from "../lib/utils.js";
import { IconButton } from "./button.js";

// A stable viewport gutter clips fixed backdrops. Replace the scrollbar with
// equal space inside the page before Base UI locks scrolling, through fade-out.
const backdrops = new WeakMap<HTMLElement, number>();
function backdropRef(node: HTMLDivElement | null) {
  if (!node) return;
  const { documentElement: root, defaultView: view } = node.ownerDocument;
  if (!view) return;
  const count = backdrops.get(root) ?? 0;
  if (!count) {
    // A menu can already hold the lock. In that case clientWidth includes
    // the reserved gutter, but the fixed backdrop still ends at its edge.
    const width = node.offsetWidth;
    if (!width || width >= view.innerWidth) return;
    const gutter = view.innerWidth - width;
    root.style.setProperty("--tact-dialog-gutter", `${gutter}px`);
    root.classList.add("tact-dialog-open");
  }
  backdrops.set(root, count + 1);
  return () => {
    const remaining = (backdrops.get(root) ?? 1) - 1;
    if (remaining) {
      backdrops.set(root, remaining);
      return;
    }
    backdrops.delete(root);
    root.classList.remove("tact-dialog-open");
    root.style.removeProperty("--tact-dialog-gutter");
  };
}

export interface DialogProps {
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  initialFocus?: DialogPrimitive.Popup.Props["initialFocus"];
  finalFocus?: DialogPrimitive.Popup.Props["finalFocus"];
}
export function Dialog({
  trigger,
  title,
  description,
  children,
  className,
  initialFocus,
  finalFocus,
  ...root
}: DialogProps) {
  const { marker, container } = usePortalScope();
  return (
    <DialogPrimitive.Root {...root}>
      {marker}
      {trigger && <DialogPrimitive.Trigger render={trigger} />}
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Backdrop ref={backdropRef} className="tact-backdrop" />
        <DialogPrimitive.Popup
          ref={scrollbarRef}
          // Base UI keeps the panel mounted for the fade. Ignore repeat input during that window.
          render={(props, state) => <div {...props} inert={!state.open} />}
          className={cn("tact-dialog tact-scrollbar", className)}
          initialFocus={initialFocus}
          finalFocus={finalFocus}
        >
          <div className="tact-dialog-head">
            <DialogPrimitive.Title className="tact-dialog-title">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close render={<IconButton size="sm" aria-label="Close" />}>
              <XIcon />
            </DialogPrimitive.Close>
          </div>
          {description && (
            <DialogPrimitive.Description className="tact-description">
              {description}
            </DialogPrimitive.Description>
          )}
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
