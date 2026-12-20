import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { fieldClass } from '@/components/newsletter/classes';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Props {
  title: string;
  submitLabel: string;
  initialName?: string;
  /** Also asks for a description. */
  withDescription?: boolean;
  pending: boolean;
  onSubmit: (name: string, description: string) => void;
}

function NameForm({ title, submitLabel, initialName = '', withDescription, pending, onSubmit, onCancel }: Props & { onCancel: () => void }) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(name.trim(), description.trim());
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <label className="block text-[13px]">
        Name
        <input className={`${fieldClass} mt-1.5`} value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      {withDescription ? (
        <label className="block text-[13px]">
          Description
          <input className={`${fieldClass} mt-1.5`} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
      ) : null}
      <DialogFooter>
        <PillButton onClick={onCancel}>Cancel</PillButton>
        <PillButton type="submit" primary busy={pending} disabled={!name.trim() || pending}>
          {submitLabel}
        </PillButton>
      </DialogFooter>
    </form>
  );
}

/** Names a new audience, or renames one. The form starts fresh each time it opens. */
export function AudienceNameDialog({ open, onClose, ...form }: Props & { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <NameForm {...form} onCancel={onClose} />
      </DialogContent>
    </Dialog>
  );
}
