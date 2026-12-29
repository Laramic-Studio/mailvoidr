import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { toastError } from '@/lib/toast';

/** Asks before blocks become HTML, because changes to the HTML do not come back into the blocks. */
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
      description="You can change every line of it. Your blocks are kept, so you can go back to them, but what you change in the HTML won't be in them."
      confirmLabel="Edit as HTML"
      pending={pending}
      onConfirm={() => void turn()}
    />
  );
}
