"use client";
import { AlertDialog as AlertPrimitive } from "@base-ui/react/alert-dialog";
import { useRef } from "react";
import { DuotoneTrashIcon } from "../icons.js";
import { Modal, DialogClose, type DialogProps } from "./dialog.js";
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
      Root={AlertPrimitive.Root}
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
