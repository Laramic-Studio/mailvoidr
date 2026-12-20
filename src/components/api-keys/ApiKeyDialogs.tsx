import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { ApiKeyRevealDialog } from '@/components/dashboard/ApiKeyRevealDialog';
import type { ApiKeyEnvironment } from '@/constants/api-keys';
import type { ApiKeyActions } from '@/hooks/useApiKeyActions';

export function ApiKeyDialogs({ actions, environment }: { actions: ApiKeyActions; environment: ApiKeyEnvironment }) {
  const { shown, rotating, revoking } = actions;
  return (
    <>
      <ApiKeyRevealDialog
        open={Boolean(shown)}
        onOpenChange={(open) => !open && actions.setShown(null)}
        name={shown?.name ?? ''}
        environment={shown?.environment ?? environment}
        plainKey={shown?.plainKey}
        apiKeyId={shown?.apiKeyId}
        title={shown?.title ?? 'View API key'}
      />
      <ConfirmDeleteDialog
        open={Boolean(rotating)}
        onOpenChange={(open) => !open && actions.setRotating(null)}
        resourceName={rotating?.name ?? ''}
        resourceLabel="API key"
        title="Rotate API key"
        description={rotating ? `The current token for "${rotating.name}" will stop working immediately. Type the key name below to confirm.` : undefined}
        confirmLabel="Rotate key"
        onConfirm={actions.rotateKey}
        isPending={actions.rotatePending}
        testId="apikey-rotate-dialog"
      />
      <ConfirmDeleteDialog
        open={Boolean(revoking)}
        onOpenChange={(open) => !open && actions.setRevoking(null)}
        resourceName={revoking?.name ?? ''}
        resourceLabel="API key"
        title="Revoke API key"
        description={revoking ? `Requests using "${revoking.name}" will fail immediately. Type the key name below to confirm.` : undefined}
        confirmLabel="Revoke key"
        onConfirm={actions.revokeKey}
        isPending={actions.revokePending}
        testId="apikey-revoke-dialog"
      />
    </>
  );
}
