import { useState } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { toastError, toastSuccess } from '@/lib/toast';
import type { Audience } from '@/types/newsletter';

/** Makes the first audience without leaving the import. */
export function NewAudienceField({ onCreate, onCreated }: { onCreate: (name: string) => Promise<Audience>; onCreated: (id: string) => void }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    try {
      onCreated((await onCreate(name.trim())).id);
      toastSuccess('Audience created.');
    } catch (error) {
      toastError(error, 'Could not create the audience.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-end gap-3">
      <TextField label="Name your first audience" placeholder="Newsletter" value={name} onChange={setName} className="min-w-0 flex-1" />
      <PillButton busy={busy} disabled={busy || !name.trim()} onClick={() => void create()} className="h-11 px-5">Create</PillButton>
    </div>
  );
}
