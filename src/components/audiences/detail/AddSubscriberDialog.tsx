import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { PlanLimitAlert } from '@/components/newsletter/SubscriberLimitNotice';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useSubscriberMutations } from '@/hooks/useNewsletter';
import { subscriberPlanLimitMessage } from '@/lib/newsletter/format';
import { toastError, toastSuccess } from '@/lib/toast';

const BLANK = { email: '', first: '', last: '' };

function AddForm({ audienceId, onClose }: { audienceId: string; onClose: () => void }) {
  const { create } = useSubscriberMutations(audienceId);
  const [values, setValues] = useState(BLANK);
  const [limit, setLimit] = useState<string | null>(null);
  const set = (field: keyof typeof BLANK) => (value: string) => setValues((current) => ({ ...current, [field]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLimit(null);
    try {
      const result = await create.mutateAsync({ email: values.email.trim(), first_name: values.first.trim() || undefined, last_name: values.last.trim() || undefined });
      toastSuccess(result.message);
      onClose();
    } catch (error) {
      const full = subscriberPlanLimitMessage(error);
      if (full) setLimit(full);
      else toastError(error, 'Could not add the subscriber.');
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Add subscriber</DialogTitle>
        <DialogDescription>We may email them to confirm first. Only add people who asked to join.</DialogDescription>
      </DialogHeader>
      <PlanLimitAlert message={limit} />
      <TextField label="Email" type="email" required value={values.email} onChange={set('email')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name (optional)" value={values.first} onChange={set('first')} />
        <TextField label="Last name (optional)" value={values.last} onChange={set('last')} />
      </div>
      <DialogFooter>
        <PillButton onClick={onClose}>Cancel</PillButton>
        <PillButton type="submit" primary busy={create.isPending} disabled={!values.email.trim() || create.isPending}>Add subscriber</PillButton>
      </DialogFooter>
    </form>
  );
}

export function AddSubscriberDialog({ open, onClose, audienceId }: { open: boolean; onClose: () => void; audienceId: string }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <AddForm audienceId={audienceId} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
