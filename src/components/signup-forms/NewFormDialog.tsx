import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PillButton } from '@/components/avara/PillButton';
import { SelectField } from '@/components/avara/SelectField';
import { TextField } from '@/components/avara/TextField';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAudiences, useFormMutations } from '@/hooks/useNewsletter';
import { toastError, toastSuccess } from '@/lib/toast';

function NewForm({ audienceId, onClose }: { audienceId?: string; onClose: () => void }) {
  const navigate = useNavigate();
  const query = useAudiences();
  const { create } = useFormMutations();
  const [name, setName] = useState('');
  const [chosen, setChosen] = useState(audienceId ?? '');
  const audiences = query.data?.data ?? [];
  // With one audience there is nothing to choose.
  const target = chosen || (audiences.length === 1 ? audiences[0].id : '');

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await create.mutateAsync({ name: name.trim(), audience_id: target });
      toastSuccess(result.message);
      navigate(`/dashboard/forms/${result.form.id}`);
    } catch (error) {
      toastError(error, 'Could not create the form.');
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader><DialogTitle>New signup form</DialogTitle></DialogHeader>
      <TextField label="Name" value={name} onChange={setName} maxLength={160} placeholder="Join our newsletter" note="Shown as the heading of the form." />
      {!audienceId && (
        <SelectField
          label="Add people to"
          placeholder="Choose an audience"
          value={target}
          onValueChange={setChosen}
          disabled={audiences.length === 0}
          options={audiences.map(({ id, name: label }) => ({ value: id, label }))}
          note={query.isSuccess && audiences.length === 0 && <><Link to="/dashboard/audiences" className="text-foreground underline underline-offset-4">Create an audience</Link> first.</>}
        />
      )}
      <DialogFooter>
        <PillButton onClick={onClose}>Cancel</PillButton>
        <PillButton type="submit" primary busy={create.isPending} disabled={!name.trim() || !target || create.isPending}>Create form</PillButton>
      </DialogFooter>
    </form>
  );
}

/** Names a new signup form and opens it. Pass `audienceId` to skip choosing the audience. */
export function NewFormDialog({ open, onClose, audienceId }: { open: boolean; onClose: () => void; audienceId?: string }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <NewForm audienceId={audienceId} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
