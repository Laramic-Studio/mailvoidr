import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { TextArea } from '@/components/avara/TextArea';
import { TextField } from '@/components/avara/TextField';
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
      <TextField label="Name" value={name} onChange={setName} />
      {withDescription && <TextArea label="Description (optional)" value={description} onChange={setDescription} />}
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
