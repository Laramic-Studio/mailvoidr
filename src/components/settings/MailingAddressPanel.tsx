import { useState, type FormEvent } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { FIELD } from '@/components/avara/TextField';
import { useNewsletterSettingsMutations } from '@/hooks/useNewsletter';
import { toastError, toastSuccess } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { NewsletterSettings } from '@/types/newsletter';

export function MailingAddressPanel({ settings }: { settings: NewsletterSettings }) {
  const { update } = useNewsletterSettingsMutations();
  const saved = settings.physical_address ?? '';
  const [address, setAddress] = useState(saved);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await update.mutateAsync({ physical_address: address.trim() });
      toastSuccess('Address saved.');
    } catch (error) {
      toastError(error, 'Could not save the address.');
    }
  };

  return (
    <Panel title="Mailing address" description="Added to the footer of campaigns that reach people in the United States. Only those need it.">
      <form onSubmit={save} className="space-y-4 px-6 pb-6">
        <textarea
          id="newsletter-physical-address"
          aria-label="Mailing address"
          rows={3}
          maxLength={500}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="Company name, street, city, country"
          className={cn(FIELD, 'block resize-none rounded-[1.25rem] py-3 leading-relaxed')}
        />
        <PillButton type="submit" primary busy={update.isPending} disabled={update.isPending || address.trim() === saved}>
          Save address
        </PillButton>
      </form>
    </Panel>
  );
}
