import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useLastValue } from '@/hooks/useLastValue';
import type { WebhookActions } from '@/hooks/useWebhookActions';
import type { WebhookEventOption } from '@/types';
import { EndpointDialog } from './EndpointDialog';
import { SecretDialog } from './SecretDialog';

/** Every dialog an endpoint can open. */
export function WebhookDialogs({ actions, events }: { actions: WebhookActions; events: WebhookEventOption[] }) {
  // Keeps the address in the dialog while it closes.
  const deleting = useLastValue(actions.deleting);
  const rotating = useLastValue(actions.rotating);

  return (
    <>
      <EndpointDialog actions={actions} events={events} />
      <SecretDialog secret={actions.secret} onClose={() => actions.setSecret(null)} />
      <ConfirmDialog
        open={Boolean(actions.rotating)}
        onClose={() => actions.setRotating(null)}
        title="Make a new signing secret?"
        description={`The current secret stops working right away. ${rotating?.url ?? ''} will not recognise our messages until you give it the new one.`}
        confirmLabel="Make new secret"
        confirmTestId="webhook-rotate-confirm"
        pending={actions.rotatePending}
        onConfirm={() => void actions.confirmRotate()}
      />
      <ConfirmDialog
        open={Boolean(actions.deleting)}
        onClose={() => actions.setDeleting(null)}
        title="Delete this endpoint?"
        description={`${deleting?.url ?? ''} stops getting events, and its delivery history is deleted too. This can't be undone.`}
        confirmLabel="Delete endpoint"
        confirmTestId="webhook-delete-confirm"
        pending={actions.deletePending}
        onConfirm={() => void actions.confirmDelete()}
      />
    </>
  );
}
