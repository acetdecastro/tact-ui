"use client";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { useCallback } from "react";
import { XIcon } from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { cn } from "../lib/utils.js";
import { Button, IconButton } from "./button.js";

export interface NoticeProps {
  /** Keep the live region mounted by passing null when there is no message. */
  message: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

export function Notice({
  message,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
}: NoticeProps) {
  return (
    <div role="status" aria-atomic="true">
      {message != null && message !== false && message !== "" && (
        <div className={cn("tact-notice", className)}>
          <div className="tact-notice-message">{message}</div>
          {(action != null || onDismiss) && (
            <div className="tact-notice-actions">
              {action}
              {onDismiss && (
                <IconButton size="sm" aria-label={dismissLabel} onClick={onDismiss}>
                  <XIcon size={16} />
                </IconButton>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export interface ToastOptions {
  /** Use the same id to refresh a notification instead of stacking duplicates. */
  id?: string;
  title: string;
  description?: string;
  timeout?: number;
  /** An optional shortcut. Keep the underlying action available after dismissal. */
  actionProps?: React.ComponentPropsWithoutRef<"button">;
}

export interface ToastControls {
  add: (options: ToastOptions) => string;
  /** Patch a live notification without restarting its timer unless timeout is supplied. */
  update: (id: string, changes: Partial<Omit<ToastOptions, "id">>) => void;
  close: (id?: string) => void;
}

function useNotifications() {
  const { add, update, close, toasts } = ToastPrimitive.useToastManager();
  // Base UI merges a repeated id. Never leave the previous action on a new message.
  const show = useCallback(
    (options: ToastOptions) => add({ actionProps: undefined, ...options }),
    [add],
  );
  return { toasts, controls: { add: show, update, close } };
}

/** Brief updates only. Use a persistent Notice when a response is required. */
export function useToast(): ToastControls {
  return useNotifications().controls;
}

export interface ToastProviderProps extends Pick<ToastPrimitive.Provider.Props, "timeout" | "limit"> {
  children: React.ReactNode | ((toast: ToastControls) => React.ReactNode);
}

function ToastHost({ children }: Pick<ToastProviderProps, "children">) {
  const { toasts, controls } = useNotifications();
  const { marker, container } = usePortalScope();
  return (
    <>
      {typeof children === "function" ? children(controls) : children}
      {marker}
      <ToastPrimitive.Portal container={container}>
        <ToastPrimitive.Viewport className="tact-toast-viewport">
          {toasts.map((toast) => (
            <ToastPrimitive.Root
              key={toast.id}
              toast={toast}
              className="tact-toast"
              inert={toast.limited || toast.transitionStatus === "ending"}
              aria-hidden={toast.transitionStatus === "ending" || undefined}
            >
              <ToastPrimitive.Content className="tact-toast-content">
                <div>
                  <ToastPrimitive.Title className="tact-toast-title" />
                  <ToastPrimitive.Description className="tact-toast-description" />
                </div>
                <div className="tact-toast-actions">
                  <ToastPrimitive.Action render={<Button size="sm" variant="ghost" />} />
                  <ToastPrimitive.Close
                    aria-hidden={false}
                    render={<IconButton size="sm" aria-label="Dismiss notification" />}
                  >
                    <XIcon size={16} />
                  </ToastPrimitive.Close>
                </div>
              </ToastPrimitive.Content>
            </ToastPrimitive.Root>
          ))}
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </>
  );
}

export function ToastProvider({ children, ...props }: ToastProviderProps) {
  return (
    <ToastPrimitive.Provider {...props}>
      <ToastHost>{children}</ToastHost>
    </ToastPrimitive.Provider>
  );
}
