import { PillButton } from '@/components/avara/PillButton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { useCampaignSend } from '@/hooks/useCampaignSend';
import { formatCount } from '@/lib/newsletter/format';
import { zoneLabel } from '@/lib/time-zones';

/** The last question before real people are emailed. */
export function SendDialog({ sending, label, recipients, from }: {
  sending: ReturnType<typeof useCampaignSend>;
  label: string;
  recipients: number | null;
  from: string;
}) {
  const people = recipients == null ? 'this audience' : recipients === 1 ? '1 person' : `${formatCount(recipients)} people`;
  const day = sending.date && new Date(`${sending.date}T00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Dialog open={sending.confirming} onOpenChange={sending.setConfirming}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{sending.later ? 'Schedule' : 'Send'} to {people}?</DialogTitle>
          <DialogDescription className="[overflow-wrap:anywhere]">
            From {from}.{sending.later && ` Goes out on ${day} at ${sending.time}, ${zoneLabel(sending.timezone)} time.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <PillButton onClick={() => sending.setConfirming(false)}>Cancel</PillButton>
          <PillButton primary busy={sending.pending} disabled={sending.pending} data-testid="campaign-confirm" onClick={() => void sending.confirm()}>{label}</PillButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
