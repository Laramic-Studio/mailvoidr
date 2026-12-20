import { useState, type FormEvent } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { TextArea } from '@/components/avara/TextArea';
import { TextField } from '@/components/avara/TextField';
import { useAudienceMutations } from '@/hooks/useNewsletter';
import { report } from '@/lib/report';
import type { Audience } from '@/types/newsletter';

/** Name, description, and deleting the audience. */
export function AudienceSettings({ audience, onDelete }: { audience: Audience; onDelete: () => void }) {
  const { update } = useAudienceMutations();
  const [name, setName] = useState(audience.name);
  const [description, setDescription] = useState(audience.description ?? '');
  const changed = name.trim() !== audience.name || description.trim() !== (audience.description ?? '');

  const save = (event: FormEvent) => {
    event.preventDefault();
    void report(() => update.mutateAsync({ id: audience.id, payload: { name: name.trim(), description: description.trim() } }), 'Audience saved.', 'Could not save the audience.');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Panel title="Name and description">
        <form onSubmit={save} className="space-y-4 px-6 pb-6">
          <TextField label="Name" value={name} onChange={setName} />
          <TextArea label="Description (optional)" rows={3} value={description} onChange={setDescription} />
          <PillButton type="submit" primary busy={update.isPending} disabled={!name.trim() || !changed || update.isPending}>Save</PillButton>
        </form>
      </Panel>
      <Panel
        title="Delete audience"
        description="Its signup forms, campaigns and reports go too."
        className="pb-2"
        action={<PillButton onClick={onDelete} data-testid="audience-delete" className="text-rose-700 dark:text-rose-400">Delete</PillButton>}
      >
        {null}
      </Panel>
    </div>
  );
}
