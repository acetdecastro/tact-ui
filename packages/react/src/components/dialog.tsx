"use client";
import { AlertDialog as AlertPrimitive } from "@base-ui/react/alert-dialog";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { useRef } from "react";
import { DuotoneTrashIcon, XIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { cn } from "../lib/utils.js";
import { Button, type ButtonProps, IconButton } from "./button.js";

// A stable viewport gutter clips fixed backdrops. Replace the scrollbar with
// equal space inside the page before Base UI locks scrolling, through fade-out.
const backdrops = new WeakMap<HTMLElement, number>();
function backdropRef(node: HTMLDivElement | null) {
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

function PanelContent({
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

function Modal({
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
}: DialogProps & { alert?: boolean }) {
  const { marker, container } = usePortalScope();
  const Root = alert ? AlertPrimitive.Root : DialogPrimitive.Root;
  return (
    <Root {...root}>
      {marker}
      {trigger && <DialogPrimitive.Trigger render={trigger} />}
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Backdrop ref={backdropRef} className="tact-backdrop" forceRender={alert} />
        <DialogPrimitive.Popup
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

export interface AlertDialogProps extends Omit<DialogProps, "initialFocus" | "footer" | "children"> {
  description: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  cancelLabel?: string;
  destructive?: boolean;
}

export function AlertDialog({
  title,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive,
  onConfirm,
  ...props
}: AlertDialogProps) {
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <Modal
      {...props}
      alert
      title={
        destructive ? (
          <span className="tact-destructive-title">
            <DuotoneTrashIcon color="var(--tact-color-error)" />
            {title}
          </span>
        ) : (
          title
        )
      }
      initialFocus={cancel}
      footer={
        <>
          <DialogClose ref={cancel} variant="ghost">
            {cancelLabel}
          </DialogClose>
          <DialogClose variant={destructive ? "destructive" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </DialogClose>
        </>
      }
    >
      {null}
    </Modal>
  );
}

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
