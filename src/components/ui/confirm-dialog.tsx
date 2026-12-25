"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
/* shadcn-style primitives, themed for CaterPro */
export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", onCancel, onConfirm }: { open: boolean; title: string; message: string; confirmLabel?: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-sm leading-6 text-muted-warm">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
