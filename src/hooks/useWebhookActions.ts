import { useState } from 'react';
import { useWebhookMutations } from '@/hooks/useWebhooks';
import type { CreateWebhookPayload } from '@/lib/api/webhooks';
import { report } from '@/lib/report';
import { toastError } from '@/lib/toast';
import { testEventFor } from '@/lib/webhook-events';
import type { WebhookEndpoint } from '@/types';

/** What can be done to an endpoint, and which dialog is open. `onTested` runs once a test is on its way. */
export function useWebhookActions(onTested: (endpoint: WebhookEndpoint) => void) {
  const { create, update, remove, rotateSecret, sendTest } = useWebhookMutations();
  /** The endpoint in the form, or 'new'. */
  const [editing, setEditing] = useState<WebhookEndpoint | 'new' | null>(null);
  const [deleting, setDeleting] = useState<WebhookEndpoint | null>(null);
  const [rotating, setRotating] = useState<WebhookEndpoint | null>(null);
  const [secret, setSecret] = useState<string | null>(null);

  async function save(payload: CreateWebhookPayload) {
    if (editing && editing !== 'new') {
      const { id } = editing;
      const saved = await report(
        async () => void (await update.mutateAsync({ id, payload: { ...payload, description: payload.description || null } })),
        'Endpoint saved.',
        'Could not save the endpoint.',
      );
      if (saved) setEditing(null);
      return;
    }
    try {
      const result = await create.mutateAsync(payload);
      setEditing(null);
      setSecret(result.plain_secret);
    } catch (error) {
      toastError(error, 'Could not add the endpoint.');
    }
  }

  async function confirmRotate() {
    if (!rotating) return;
    try {
      const result = await rotateSecret.mutateAsync(rotating.id);
      setRotating(null);
      setSecret(result.plain_secret);
    } catch (error) {
      toastError(error, 'Could not make a new secret.');
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const { id } = deleting;
    if (await report(async () => void (await remove.mutateAsync(id)), 'Endpoint deleted.', 'Could not delete the endpoint.')) setDeleting(null);
  }

  const toggle = (endpoint: WebhookEndpoint) => {
    const active = endpoint.status === 'active';
    return report(
      async () => void (await update.mutateAsync({ id: endpoint.id, payload: { status: active ? 'paused' : 'active' } })),
      active ? 'Endpoint paused.' : 'Endpoint is getting events again.',
      active ? 'Could not pause the endpoint.' : 'Could not turn the endpoint on.',
    );
  };

  async function test(endpoint: WebhookEndpoint) {
    const event = testEventFor(endpoint.events);
    if (!event) return;
    const sent = await report(async () => void (await sendTest.mutateAsync({ id: endpoint.id, event })), 'Test sent.', 'Could not send the test.');
    if (sent) onTested(endpoint);
  }

  return {
    editing, setEditing, save, saving: create.isPending || update.isPending,
    deleting, setDeleting, confirmDelete, deletePending: remove.isPending,
    rotating, setRotating, confirmRotate, rotatePending: rotateSecret.isPending,
    secret, setSecret,
    toggle, test,
  };
}

export type WebhookActions = ReturnType<typeof useWebhookActions>;
