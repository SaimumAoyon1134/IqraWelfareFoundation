import type { ReactNode } from "react";
import { Button, Modal } from "@/components/common";

/** "Are you sure?" for actions that change what visitors see or cannot be undone. */
export function ConfirmDialog({ open, title, children, confirmLabel, danger = true, busy = false, onConfirm, onCancel }: {
  open: boolean; title: string; children: ReactNode; confirmLabel: string; danger?: boolean; busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={busy ? () => undefined : onCancel} title={title}>
      <div className="space-y-6">
        <div className="text-ink/85">{children}</div>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} disabled={busy}>{busy ? "Working" : confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
}
