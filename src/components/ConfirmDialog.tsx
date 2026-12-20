import type { ReactNode } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** Asks before something is deleted. Use ConfirmDeleteDialog when the name should be typed first. */
export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  pending,
  onConfirm,
  confirmTestId,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pending?: boolean;
  onConfirm: () => void;
  confirmTestId?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="[overflow-wrap:anywhere]">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <PillButton onClick={onClose}>Cancel</PillButton>
          <PillButton danger busy={pending} disabled={pending} data-testid={confirmTestId} onClick={onConfirm}>
            {confirmLabel}
          </PillButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
