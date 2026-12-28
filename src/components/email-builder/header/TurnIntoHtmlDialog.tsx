import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { toastError } from '@/lib/toast';

/** Asks before blocks become HTML, because that only goes one way. */
export function TurnIntoHtmlDialog({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: () => Promise<void> }) {
  const [pending, setPending] = useState(false);

  async function turn() {
    setPending(true);
    try {
      await onConfirm();
    } catch (error) {
      setPending(false);
      toastError(error, 'Could not make the HTML.');
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title="Edit this email as HTML?"
      description="You can change every line of it. Once you save, it can't be turned back into blocks."
      confirmLabel="Edit as HTML"
      pending={pending}
      onConfirm={() => void turn()}
    />
  );
}
