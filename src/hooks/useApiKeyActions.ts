import { useState } from 'react';
import type { ApiKeyEnvironment } from '@/constants/api-keys';
import { useApiKeyMutations } from '@/hooks/useApiKeys';
import { toastError, toastSuccess } from '@/lib/toast';
import type { ApiKey } from '@/types';

/** A key being shown: straight after it was made or rotated (with its text), or looked up again by id. */
export interface ShownKey {
  title: string;
  name: string;
  environment: ApiKeyEnvironment;
  plainKey?: string;
  apiKeyId?: string;
}

/** View, rotate and revoke for API keys, and which of their dialogs is open. */
export function useApiKeyActions(environment: ApiKeyEnvironment) {
  const { rotate, revoke } = useApiKeyMutations(environment);
  const [shown, setShown] = useState<ShownKey | null>(null);
  const [rotating, setRotating] = useState<ApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  const view = (key: ApiKey) => setShown({ title: 'View API key', name: key.name, environment: key.environment, apiKeyId: key.id });

  async function rotateKey() {
    if (!rotating) return;
    try {
      const result = await rotate.mutateAsync(rotating.id);
      setRotating(null);
      setShown({ title: 'API key rotated', name: result.api_key.name, environment: result.api_key.environment, plainKey: result.plain_key });
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not rotate API key.');
    }
  }

  async function revokeKey() {
    if (!revoking) return;
    try {
      const result = await revoke.mutateAsync(revoking.id);
      setRevoking(null);
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not revoke API key.');
    }
  }

  return {
    shown, setShown, view,
    rotating, setRotating, rotateKey, rotatePending: rotate.isPending,
    revoking, setRevoking, revokeKey, revokePending: revoke.isPending,
  };
}

export type ApiKeyActions = ReturnType<typeof useApiKeyActions>;
