import { RotateCcw } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { PillLink } from '@/components/avara/PillLink';
import { useWebhookAccess } from '@/hooks/useWebhookAccess';
import { useWebhookMutations } from '@/hooks/useWebhooks';
import { toastError, toastFailure, toastSuccess } from '@/lib/toast';
import { deliveryResult, isMissed } from '@/lib/webhook-delivery';
import type { WebhookDelivery } from '@/types';

/** Sends a delivery again. Nothing is tried again by itself, so a missed event waits for this button. */
export function ResendFooter({ delivery }: { delivery: WebhookDelivery }) {
  const { canManage, canResend } = useWebhookAccess();
  const { replay } = useWebhookMutations();
  if (!canManage) return null;

  async function resend() {
    try {
      const { delivery: sent } = await replay.mutateAsync(delivery.id);
      if (sent.outcome === 'delivered') toastSuccess('Your app received it.');
      else toastFailure(`It did not arrive. ${deliveryResult(sent).detail}`);
    } catch (error) {
      toastError(error, 'Could not send it again.');
    }
  }

  return (
    <footer className="flex items-center justify-between gap-4 border-t border-border/60 px-6 py-4">
      <p className="text-[12.5px] text-muted-foreground">
        {!canResend ? 'Sending an event again comes with the Starter plan.' : isMissed(delivery) ? "We don't try again by ourselves." : 'Your app gets the same event once more.'}
      </p>
      {canResend ? (
        <PillButton icon={RotateCcw} className="shrink-0" data-testid="webhook-resend" busy={replay.isPending} disabled={replay.isPending || delivery.outcome === 'sending'} onClick={() => void resend()}>
          Send again
        </PillButton>
      ) : (
        <PillLink to="/dashboard/billing">View plans</PillLink>
      )}
    </footer>
  );
}
