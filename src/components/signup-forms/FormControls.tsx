import { useState } from 'react';
import { Pause, Play, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PillButton } from '@/components/avara/PillButton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useFormMutations } from '@/hooks/useNewsletter';
import { report } from '@/lib/report';
import type { NewsletterForm } from '@/types/newsletter';
import { FormStatusPill } from './FormStatusPill';

/** Pauses, turns back on or deletes a signup form. */
export function FormControls({ form, canEdit }: { form: NewsletterForm; canEdit: boolean }) {
  const navigate = useNavigate();
  const { update, remove } = useFormMutations();
  const [deleting, setDeleting] = useState(false);
  const active = form.status === 'active';

  const toggle = () =>
    void report(
      async () => void (await update.mutateAsync({ id: form.id, payload: { status: active ? 'draft' : 'active' } })),
      active ? 'Form paused.' : 'Form is taking signups again.',
      active ? 'Could not pause the form.' : 'Could not turn the form on.',
    );
  const confirmDelete = async () => {
    if (await report(() => remove.mutateAsync(form.id), 'Form deleted.', 'Could not delete the form.')) navigate('/dashboard/forms');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FormStatusPill status={form.status} />
      {canEdit && (
        <>
          <PillButton icon={active ? Pause : Play} busy={update.isPending} disabled={update.isPending} onClick={toggle} data-testid="form-pause">{active ? 'Pause' : 'Turn on'}</PillButton>
          <PillButton icon={Trash2} onClick={() => setDeleting(true)} data-testid="form-delete" className="text-rose-700 dark:text-rose-400">Delete</PillButton>
        </>
      )}
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={`Delete ${form.name}?`}
        description="Its link stops working everywhere you shared it, and it can't be undone. People who already signed up stay in the audience."
        confirmLabel="Delete form"
        confirmTestId="form-delete-confirm"
        pending={remove.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
