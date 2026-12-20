import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLastValue } from '@/hooks/useLastValue';
import type { WebhookActions } from '@/hooks/useWebhookActions';
import type { WebhookEndpoint, WebhookEventOption } from '@/types';
import { EventPicker } from './EventPicker';

const STARTER_EVENTS = ['email.delivered', 'email.bounced', 'email.failed'];

function EndpointForm({ endpoint, events, actions }: { endpoint: WebhookEndpoint | null; events: WebhookEventOption[]; actions: WebhookActions }) {
  const [url, setUrl] = useState(endpoint?.url ?? '');
  const [name, setName] = useState(endpoint?.description ?? '');
  const [picked, setPicked] = useState(endpoint?.events ?? STARTER_EVENTS);
  const address = url.trim();
  const insecure = /^http:\/\//i.test(address);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void actions.save({ url: address, events: picked, description: name.trim() });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{endpoint ? 'Edit endpoint' : 'Add an endpoint'}</DialogTitle>
        <DialogDescription className="text-[13px]">We send a POST request to this URL each time one of the events happens.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
        <TextField
          label="URL"
          data-testid="webhook-url"
          value={url}
          onChange={setUrl}
          placeholder="https://api.example.com/webhooks/mailvoidr"
          autoComplete="off"
          spellCheck={false}
          inputMode="url"
          maxLength={255}
          note={insecure && <span role="alert" className="text-rose-700 dark:text-rose-400">Use an address that starts with https://</span>}
        />
        <TextField label="Name (optional)" value={name} onChange={setName} placeholder="Production app" maxLength={255} />
      </div>
      <EventPicker options={events} value={picked} onChange={setPicked} />
      {/* Stays in view while the events scroll. */}
      <DialogFooter className="sticky -bottom-6 -mx-6 !-mb-6 bg-card px-6 pb-6 pt-4">
        <PillButton onClick={() => actions.setEditing(null)}>Cancel</PillButton>
        <PillButton type="submit" primary data-testid="webhook-save" busy={actions.saving} disabled={actions.saving || !address || insecure || picked.length === 0}>
          {endpoint ? 'Save' : 'Add endpoint'}
        </PillButton>
      </DialogFooter>
    </form>
  );
}

/** Adds an endpoint, or changes one. */
export function EndpointDialog({ actions, events }: { actions: WebhookActions; events: WebhookEventOption[] }) {
  // Keeps the form as it was while the dialog closes.
  const shown = useLastValue(actions.editing);

  return (
    <Dialog open={Boolean(actions.editing)} onOpenChange={(open) => !open && actions.setEditing(null)}>
      <DialogContent className="max-w-2xl">
        <EndpointForm endpoint={shown === 'new' ? null : shown} events={events} actions={actions} />
      </DialogContent>
    </Dialog>
  );
}
