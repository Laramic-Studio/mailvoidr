import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PillButton } from '@/components/avara/PillButton';
import { fieldClass } from '@/components/newsletter/classes';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { toastError, toastSuccess } from '@/lib/toast';

/** Names a new campaign, saves it as a draft and opens it. */
export function NewCampaignDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const { create } = useCampaignMutations();
  const [name, setName] = useState('');

  async function handleCreate() {
    try {
      const result = await create.mutateAsync({ name: name.trim() });
      onOpenChange(false);
      setName('');
      toastSuccess(result.message);
      navigate(`/dashboard/campaigns/${result.campaign.id}`);
    } catch (error) {
      toastError(error, 'Could not create the campaign.');
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>New campaign</DialogTitle></DialogHeader>
        <label className="block text-[13px]">
          Name
          <input className={`${fieldClass} mt-1.5`} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <DialogFooter>
          <PillButton onClick={() => onOpenChange(false)}>Cancel</PillButton>
          <PillButton primary busy={create.isPending} disabled={!name.trim() || create.isPending} onClick={() => void handleCreate()}>
            Create draft
          </PillButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
