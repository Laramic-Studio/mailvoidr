import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createWebhook,
  deleteWebhook,
  fetchWebhookDeliveries,
  fetchWebhooks,
  replayWebhookDelivery,
  rotateWebhookSecret,
  testWebhook,
  updateWebhook,
  type CreateWebhookPayload,
  type UpdateWebhookPayload,
} from '@/lib/api/webhooks';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/useAuth';
import type { WebhookDelivery, WebhookDeliveryFilters } from '@/types';

export function useWebhooks() {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.webhooks.all,
    queryFn: fetchWebhooks,
    enabled: Boolean(user?.onboarding_completed),
  });
}

const SENDING_FOR = 2 * 60_000;

/** Something sent in the last two minutes has no answer yet. */
const isWaiting = (rows: WebhookDelivery[] = []) =>
  rows.some((row) => row.outcome === 'sending' && Date.now() - new Date(row.created_at).getTime() < SENDING_FOR);

export function useWebhookDeliveries(filters: WebhookDeliveryFilters) {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.webhooks.deliveries(filters),
    queryFn: () => fetchWebhookDeliveries(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
    // Quick while an answer is due, slow otherwise, so the list needs no refresh button.
    refetchInterval: (query) => (query.state.status === 'error' ? false : isWaiting(query.state.data?.data) ? 2_000 : 30_000),
    enabled: Boolean(user?.onboarding_completed),
  });
}

export function useWebhookMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['webhooks'] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateWebhookPayload) => createWebhook(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateWebhookPayload }) =>
      updateWebhook(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: deleteWebhook,
    onSuccess: invalidate,
  });

  const rotateSecret = useMutation({
    mutationFn: rotateWebhookSecret,
    onSuccess: invalidate,
  });

  const sendTest = useMutation({
    mutationFn: ({ id, event }: { id: string; event: string }) => testWebhook(id, event),
    onSuccess: invalidate,
  });

  const replay = useMutation({
    mutationFn: replayWebhookDelivery,
    onSuccess: invalidate,
  });

  return { create, update, remove, rotateSecret, sendTest, replay };
}
