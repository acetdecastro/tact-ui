"use client";
import { AlertDialog, Button, Notice } from "@tact-ui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { configs, reserveSave, type Product } from "./demo";

type Operation = { commit: () => void; preview?: (active: boolean) => void };
type Phase = "idle" | "pending" | "warning" | "error" | "offline" | "fail";
function values(form: HTMLFormElement) {
  return JSON.stringify(Array.from(new FormData(form)));
}

export function useSave(product: Product, close?: () => void) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [discard, setDiscard] = useState(false);
  const current = useRef<Operation | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const form = useRef<HTMLFormElement | null>(null);
  const initial = useRef("");
  const destination = useRef<string | null>(null);
  const bind = useCallback((node: HTMLFormElement | null) => {
    form.current = node;
    if (node) initial.current = values(node);
  }, []);
  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    current.current?.preview?.(false);
    current.current = null;
    setPhase("idle");
  }, []);
  useEffect(() => {
    const key = `tact-cancel-${product}`;
    function guard(event: BeforeUnloadEvent) {
      if (form.current && values(form.current) !== initial.current) {
        event.preventDefault();
        event.returnValue = true;
      }
    }
    function navigate(event: MouseEvent) {
      if (
        !form.current ||
        form.current.closest("[inert]") ||
        !(event.target instanceof Element) ||
        event.defaultPrevented
      )
        return;
      const link = event.target.closest("a[href]");
      if (!link || link.getAttribute("target") === "_blank" || initial.current === values(form.current))
        return;
      event.preventDefault();
      event.stopPropagation();
      destination.current = link.getAttribute("href");
      setDiscard(true);
    }
    document.addEventListener("click", navigate, true);
    window.addEventListener(key, cancel);
    window.addEventListener("beforeunload", guard);
    return () => {
      document.removeEventListener("click", navigate, true);
      window.removeEventListener(key, cancel);
      window.removeEventListener("beforeunload", guard);
      window.clearTimeout(timer.current);
    };
  }, [product, cancel]);

  function submit(commit: () => void, preview?: Operation["preview"]) {
    if (phase === "pending" || phase === "warning") return;
    const options = reserveSave(product);
    const action = { commit: commitForm, preview };
    current.current = action;
    if (options.offline || options.mode === "fail") {
      setPhase(options.offline ? "offline" : "fail");
      return;
    }

    function commitForm() {
      if (form.current) initial.current = values(form.current);
      commit();
    }

    function resolve() {
      if (current.current !== action) return;
      if (options.next === "warning") {
        setPhase("warning");
        return;
      }
      if (options.next === "error") {
        preview?.(false);
        setPhase("error");
        return;
      }
      cancel();
      commitForm();
    }
    if (options.mode === "slow") {
      setPhase("pending");
      if (options.next !== "warning") preview?.(true);
      timer.current = window.setTimeout(resolve, Number(options.latency));
    } else resolve();
  }
  const pending = phase === "pending";
  function retry() {
    const action = current.current;
    if (phase === "fail" || phase === "offline") {
      const store = configs[product];
      store.write({
        ...store.snapshot(),
        ...(phase === "offline" ? { offline: false } : { mode: "normal" as const }),
      });
    }
    cancel();
    if (form.current) form.current.requestSubmit();
    else if (action) submit(action.commit, action.preview);
  }
  function dismiss() {
    if (pending) return;
    if (form.current && initial.current !== values(form.current)) {
      setDiscard(true);
      return;
    }
    cancel();
    close?.();
  }
  const error =
    phase === "offline"
      ? "Offline. Reconnect to save."
      : phase === "fail"
        ? "Failure simulation is on."
        : phase === "error"
          ? "Couldn’t save. Your changes haven’t been applied."
          : null;
  return {
    submit,
    pending,
    bind,
    dismiss,
    cancel,
    feedback: (
      <>
        {pending && (
          <p role="status" className="tact-hint">
            Saving…
          </p>
        )}
        {error && (
          <Notice
            role="alert"
            tone="error"
            message={error}
            onDismiss={cancel}
            action={
              <Button type="button" size="sm" variant="ghost" onClick={retry}>
                {phase === "offline"
                  ? "Reconnect and retry"
                  : phase === "fail"
                    ? "Resume and retry"
                    : "Retry"}
              </Button>
            }
          />
        )}
        <AlertDialog
          title="Continue with this save?"
          description="Sync is delayed. Continue to save locally or cancel to keep reviewing your changes."
          open={phase === "warning"}
          onOpenChange={(open) => {
            if (!open) cancel();
          }}
          confirmLabel="Continue"
          onConfirm={() => {
            const action = current.current;
            cancel();
            action?.commit();
          }}
        />
        <AlertDialog
          title="Discard changes?"
          description="Your unsaved edits will be lost."
          destructive
          open={discard}
          onOpenChange={(open) => {
            setDiscard(open);
            if (!open) destination.current = null;
          }}
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          onConfirm={() => {
            cancel();
            if (form.current) initial.current = values(form.current);
            close?.();
            if (destination.current) window.location.assign(destination.current);
          }}
        />
      </>
    ),
  };
}
