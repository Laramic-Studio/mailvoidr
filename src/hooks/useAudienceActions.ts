import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudienceMutations } from '@/hooks/useNewsletter';
import { exportAudience } from '@/lib/api/newsletter';
import { saveBlob } from '@/lib/newsletter/download';
import { toastError, toastSuccess } from '@/lib/toast';
import type { Audience } from '@/types/newsletter';

/** Create, rename, delete and export for audiences, and which of their dialogs is open. */
export function useAudienceActions() {
  const navigate = useNavigate();
  const { create, update, remove } = useAudienceMutations();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Audience | null>(null);
  const [deleting, setDeleting] = useState<Audience | null>(null);

  async function createAudience(name: string, description: string) {
    try {
      const result = await create.mutateAsync({ name, description: description || undefined });
      setCreating(false);
      toastSuccess(result.message);
      navigate(`/dashboard/audiences/${result.audience.id}`);
    } catch (error) {
      toastError(error, 'Could not create the audience.');
    }
  }

  async function renameAudience(name: string) {
    if (!renaming) return;
    try {
      const result = await update.mutateAsync({ id: renaming.id, payload: { name } });
      setRenaming(null);
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not rename the audience.');
    }
  }

  async function deleteAudience() {
    if (!deleting) return;
    try {
      const result = await remove.mutateAsync(deleting.id);
      setDeleting(null);
      toastSuccess(result.message);
      navigate('/dashboard/audiences');
    } catch (error) {
      toastError(error, 'Could not delete the audience.');
    }
  }

  async function exportCsv(audience: Audience) {
    try {
      saveBlob(await exportAudience(audience.id), `${audience.name}.csv`);
    } catch (error) {
      toastError(error, 'Could not export this audience.');
    }
  }

  return {
    creating, setCreating, createAudience, createPending: create.isPending,
    renaming, setRenaming, renameAudience, renamePending: update.isPending,
    deleting, setDeleting, deleteAudience, deletePending: remove.isPending,
    exportCsv,
    /** For the import wizard, which handles its own errors and stays on this page. */
    createForImport: async (name: string) => (await create.mutateAsync({ name })).audience,
  };
}

export type AudienceActions = ReturnType<typeof useAudienceActions>;
