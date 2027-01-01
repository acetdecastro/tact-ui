"use client";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { scrollbarRef } from "../lib/scrollbar.js";
import { cn } from "../lib/utils.js";
import { Button, type ButtonProps, IconButton } from "./button.js";

// A fixed backdrop can be narrower than the page on mobile WebKit. Only
// compensate for space that the document actually loses to its scrollbar.
function documentGutter(root: HTMLElement, view: Window) {
  const width = root.clientWidth;
  const gutter = width ? view.innerWidth - width : 0;
  const reserved = root.offsetWidth;
  const policy = reserved < width ? view.getComputedStyle(root).scrollbarGutter : undefined;
  if (!policy?.includes("stable")) return { gutter, both: false };

  // A menu lock, a short page or a mirrored gutter can reserve space inside
  // clientWidth. Measure only that space, excluding any constraints on html.
  const previous = root.style.scrollbarGutter;
  const priority = root.style.getPropertyPriority("scrollbar-gutter");
  try {
    root.style.scrollbarGutter = "auto";
    const extra = root.offsetWidth - reserved;
    const both = extra > 0 && policy.includes("both-edges");
    return { gutter: (gutter + extra) / (both ? 2 : 1), both };
  } finally {
    root.style.setProperty("scrollbar-gutter", previous, priority);
  }
}

// Replace the gutter before Base UI locks scrolling and keep it through fade-out.
const backdrops = new WeakMap<HTMLElement, { count: number }>();
export function backdropRef(node: HTMLDivElement | null) {
  if (!node) return;
  const { documentElement: root, defaultView: view } = node.ownerDocument;
  if (!view) return;
  const current = backdrops.get(root);
  if (!current) {
    const { gutter, both } = documentGutter(root, view);
    if (gutter <= 0) return;
    root.style.setProperty("--tact-dialog-gutter", `${gutter}px`);
    root.classList.add("tact-dialog-open");
    if (both) root.classList.add("tact-dialog-both-edges");
  }
  // Reuse the gutter on a quick reopen, but invalidate any pending cleanup.
  const lock = current?.count ? current : { count: 0 };
  lock.count++;
  backdrops.set(root, lock);
  return () => {
    if (--lock.count) return;
    function restore() {
      if (backdrops.get(root) !== lock) return;
      backdrops.delete(root);
      root.classList.remove("tact-dialog-open", "tact-dialog-both-edges");
      root.style.removeProperty("--tact-dialog-gutter");
    }
    // With reduced motion the backdrop can unmount before Base UI's queued
    // unlock. Keep the margin until that task has run.
    if (root.style.overflowY === "hidden" || root.ownerDocument.body.style.overflowY === "hidden") {
      view.queueMicrotask(() => view.setTimeout(restore, 0));
    } else {
      restore();
    }
  };
}

export interface DialogProps {
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  initialFocus?: DialogPrimitive.Popup.Props["initialFocus"];
  finalFocus?: DialogPrimitive.Popup.Props["finalFocus"];
}

export type DialogCloseProps = Omit<ButtonProps, "nativeButton" | "type" | "render">;

export function DialogClose({ variant = "secondary", ...props }: DialogCloseProps) {
  return (
    <DialogPrimitive.Close
      disabled={props.disabled || props.loading}
      render={<Button {...props} type="button" variant={variant} />}
    />
  );
}

export function PanelContent({
  title,
  description,
  children,
  footer,
  alert,
}: Pick<DialogProps, "title" | "description" | "children" | "footer"> & { alert?: boolean }) {
  return (
    <>
      <div className="tact-dialog-head">
        <DialogPrimitive.Title className="tact-dialog-title">{title}</DialogPrimitive.Title>
        {!alert && (
          <DialogPrimitive.Close render={<IconButton size="sm" aria-label="Close" />}>
            <XIcon />
          </DialogPrimitive.Close>
        )}
      </div>
      {description && (
        <DialogPrimitive.Description className="tact-description">
          {description}
        </DialogPrimitive.Description>
      )}
      {children}
      {footer && <div className="tact-dialog-footer">{footer}</div>}
    </>
  );
}

export function Modal({
  Root = DialogPrimitive.Root,
  alert,
  trigger,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  initialFocus,
  finalFocus,
  ...root
}: DialogProps & {
  alert?: boolean;
  Root?: typeof DialogPrimitive.Root | typeof import("@base-ui/react/alert-dialog").AlertDialog.Root;
}) {
  const { marker, container } = usePortalScope();
  return (
    <Root {...root}>
      {marker}
      {trigger && <DialogPrimitive.Trigger render={trigger} />}
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Backdrop ref={backdropRef} className="tact-backdrop" forceRender={alert} />
        <DialogPrimitive.Popup
          ref={scrollbarRef}
          // Base UI keeps the panel mounted for the fade. Ignore repeat input during that window.
          render={(props, state) => <div {...props} inert={!state.open} />}
          data-size={size}
          className={cn("tact-dialog tact-scrollbar", className)}
          initialFocus={initialFocus}
          finalFocus={finalFocus}
        >
          <PanelContent title={title} description={description} footer={footer} alert={alert}>
            {children}
          </PanelContent>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </Root>
  );
}

export function Dialog(props: DialogProps) {
  return <Modal {...props} />;
}
