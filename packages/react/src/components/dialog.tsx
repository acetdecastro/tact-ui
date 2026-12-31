"use client";
import { scrollbarRef } from "../lib/scrollbar.js";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { cn } from "../lib/utils.js";
import { Button, type ButtonProps, IconButton } from "./button.js";

// A stable viewport gutter clips fixed backdrops. Replace the scrollbar with
// equal space inside the page before Base UI locks scrolling, through fade-out.
const backdrops = new WeakMap<HTMLElement, number>();
export function backdropRef(node: HTMLDivElement | null) {
  if (!node) return;
  const { documentElement: root, defaultView: view } = node.ownerDocument;
  if (!view) return;
  const count = backdrops.get(root) ?? 0;
  if (!count) {
    // An open menu can already include the gutter in clientWidth. On WebKit,
    // a remounted drawer can instead report the full width on the backdrop.
    const width = Math.min(node.offsetWidth, root.clientWidth);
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
