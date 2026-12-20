import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { toastError, toastSuccess } from '@/lib/toast';

/** Names a new campaign, saves it as a draft and opens it. */
export function NewCampaignDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const { create } = useCampaignMutations();
  const [name, setName] = useState('');

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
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
        <form onSubmit={handleCreate} className="space-y-5">
          <DialogHeader><DialogTitle>New campaign</DialogTitle></DialogHeader>
          <TextField label="Name" value={name} onChange={setName} maxLength={160} placeholder="December newsletter" note="Only your team sees this." />
          <DialogFooter>
            <PillButton onClick={() => onOpenChange(false)}>Cancel</PillButton>
            <PillButton type="submit" primary busy={create.isPending} disabled={!name.trim() || create.isPending}>Create draft</PillButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
