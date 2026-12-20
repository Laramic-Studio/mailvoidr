import { useState } from 'react';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useForm, useFormMutations } from '@/hooks/useNewsletter';
import { canSave, NO_EDITS, sectionPayload, withEdits, type FormEdits, type FormSection } from '@/lib/newsletter/form-edits';
import { report } from '@/lib/report';
import { toastFailure } from '@/lib/toast';

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/** One signup form with its unsaved changes. Each tab saves on its own. */
export function useFormBuilder(id: string) {
  const query = useForm(id);
  const canEdit = useCanEdit();
  const { update, uploadLogo } = useFormMutations();
  const [edits, setEdits] = useState<FormEdits>(NO_EDITS);
  const saved = query.data?.form;

  return {
    query,
    canEdit,
    form: saved && withEdits(saved, edits),
    saving: update.isPending,
    uploading: uploadLogo.isPending,
    canSave: (section: FormSection) => canEdit && !update.isPending && canSave(section, edits),
    edit: <S extends FormSection>(section: S, patch: FormEdits[S]) => setEdits((all) => ({ ...all, [section]: { ...all[section], ...patch } })),
    save: async (section: FormSection) => {
      const done = await report(() => update.mutateAsync({ id, payload: sectionPayload(section, edits) }), 'Form saved.', 'Could not save the form.');
      if (done) setEdits((all) => ({ ...all, [section]: {} }));
    },
    setLogo: (file: File, placement: 'confirmation_email' | 'confirmation_page') => {
      if (file.size > MAX_LOGO_BYTES) return toastFailure('The logo must be 2 MB or smaller.');
      void report(() => uploadLogo.mutateAsync({ id, file, placement }), 'Logo saved.', 'Could not upload the logo.');
    },
  };
}

export type FormBuilderState = ReturnType<typeof useFormBuilder>;
