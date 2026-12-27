"use client";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { useCallback } from "react";
import {
  XIcon,
  DuotoneCircleCheckIcon,
  DuotoneAlertTriangleIcon,
  DuotoneCircleXIcon,
  DuotoneInfoIcon,
} from "../icons.js";
import { usePortalScope } from "../lib/scope.js";
import { cn } from "../lib/utils.js";
import { Button, IconButton } from "./button.js";
import { Status, type StatusProps } from "./layout.js";

const feedbackIcons = {
  success: DuotoneCircleCheckIcon,
  warning: DuotoneAlertTriangleIcon,
  error: DuotoneCircleXIcon,
  information: DuotoneInfoIcon,
  neutral: null,
};

function FeedbackMessage({ tone, children }: Pick<StatusProps, "tone" | "children">) {
  const Icon = feedbackIcons[tone ?? "neutral"];
  return (
    <div className="tact-feedback-message">
      {Icon && (
        <Status tone={tone} aria-hidden="true">
          <Icon />
        </Status>
      )}
      <div>{children}</div>
    </div>
  );
}

export interface NoticeProps {
  /** Keep the live region mounted by passing null when there is no message. */
  message: React.ReactNode;
  tone?: StatusProps["tone"];
  /** Reserve alert for urgent interruptions, independent of the visual tone. */
  role?: "status" | "alert";
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

export function Notice({
  message,
  tone = "neutral",
  role = "status",
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
}: NoticeProps) {
  return (
    <div role={role} aria-atomic="true">
      {message != null && message !== false && message !== "" && (
        <div className={cn("tact-notice", className)} data-tone={tone}>
          <FeedbackMessage tone={tone}>{message}</FeedbackMessage>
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
  tone?: StatusProps["tone"];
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
  const { add, update, close, toasts } = ToastPrimitive.useToastManager<{
    tone?: ToastOptions["tone"];
    revision?: number;
  }>();
  // Base UI merges a repeated id. Reset the previous tone and action on a new message.
  const show = useCallback(
    ({ tone, ...options }: ToastOptions) =>
      add({ data: { tone, revision: performance.now() }, actionProps: undefined, ...options }),
    [add],
  );
  const patch = useCallback<ToastControls["update"]>(
    (id, changes) => {
      const { tone, ...options } = changes;
      const prior = toasts.find((toast) => toast.id === id)?.data;
      update(id, {
        ...options,
        data: {
          tone: "tone" in changes ? tone : prior?.tone,
          revision: changes.timeout !== undefined ? performance.now() : prior?.revision,
        },
      });
    },
    [update, toasts],
  );
  return { toasts, controls: { add: show, update: patch, close } };
}

/** Brief updates only. Use a persistent Notice when a response is required. */
export function useToast(): ToastControls {
  return useNotifications().controls;
}

export interface ToastProviderProps extends Pick<ToastPrimitive.Provider.Props, "timeout" | "limit"> {
  countdown?: boolean;
  children: React.ReactNode | ((toast: ToastControls) => React.ReactNode);
}

function ToastHost({ children, countdown, timeout = 5000 }: ToastProviderProps) {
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
              data-tone={toast.data?.tone ?? "neutral"}
              inert={toast.limited || toast.transitionStatus === "ending"}
              aria-hidden={toast.transitionStatus === "ending" || undefined}
            >
              <ToastPrimitive.Content className="tact-toast-content">
                <FeedbackMessage tone={toast.data?.tone}>
                  <ToastPrimitive.Title className="tact-toast-title" />
                  <ToastPrimitive.Description className="tact-toast-description" />
                </FeedbackMessage>
                <div className="tact-toast-actions">
                  <ToastPrimitive.Action render={<Button size="sm" variant="ghost" />} />
                  <ToastPrimitive.Close
                    aria-hidden={false}
                    render={<IconButton size="sm" aria-label="Dismiss notification" />}
                  >
                    <XIcon size={16} />
                  </ToastPrimitive.Close>
                </div>
                {countdown && toast.actionProps && (toast.timeout ?? timeout) > 0 && (
                  <span
                    key={toast.data?.revision}
                    aria-hidden="true"
                    className="tact-toast-countdown"
                    style={{ animationDuration: `${toast.timeout ?? timeout}ms` }}
                  />
                )}
              </ToastPrimitive.Content>
            </ToastPrimitive.Root>
          ))}
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </>
  );
}

export function ToastProvider({ children, countdown, ...props }: ToastProviderProps) {
  return (
    <ToastPrimitive.Provider {...props}>
      <ToastHost countdown={countdown} timeout={props.timeout}>
        {children}
      </ToastHost>
    </ToastPrimitive.Provider>
  );
}
