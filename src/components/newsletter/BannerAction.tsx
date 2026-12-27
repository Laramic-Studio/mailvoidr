import { PillButton } from '@/components/avara/PillButton';
import { PillLink } from '@/components/avara/PillLink';
import type { CampaignAction } from '@/lib/newsletter/format';
import { newTicketPath } from '@/lib/support';

export interface BannerHandlers {
  pending?: boolean;
  onEdit?: () => void;
  onCancel?: () => void;
  onPause?: () => void;
  onResume?: () => void;
}

export function BannerAction({ action, pending, onEdit, onCancel, onPause, onResume }: BannerHandlers & { action: CampaignAction }) {
  if (action === 'contact_support') return <PillLink to={newTicketPath()} testId="campaign-contact-support">Contact support</PillLink>;

  const { label, onClick } = {
    edit: { label: 'Edit', onClick: onEdit },
    cancel: { label: 'Cancel campaign', onClick: onCancel },
    pause: { label: 'Pause', onClick: onPause },
    resume: { label: 'Resume', onClick: onResume },
  }[action];

  return (
    <PillButton primary={action === 'resume'} disabled={pending} onClick={onClick} data-testid={`campaign-${action}`}>
      {label}
    </PillButton>
  );
}
