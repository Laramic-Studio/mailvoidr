import { QueryErrorState } from '@/components/QueryErrorState';
import { useNewsletterSettings } from '@/hooks/useNewsletter';
import { ImportConfirmationPanel } from './ImportConfirmationPanel';
import { MailingAddressPanel } from './MailingAddressPanel';
import { SendingLimitsPanel } from './SendingLimitsPanel';
import { SettingsSkeleton } from './SettingsSkeleton';

/** Settings that only matter to campaigns. */
export function NewsletterSettings() {
  const query = useNewsletterSettings();
  if (query.isError) return <QueryErrorState framed error={query.error} subject="campaign settings" onRetry={() => void query.refetch()} retrying={query.isFetching} />;
  if (!query.data) return <SettingsSkeleton />;

  return (
    <>
      <MailingAddressPanel settings={query.data} />
      <ImportConfirmationPanel settings={query.data} />
      <SendingLimitsPanel settings={query.data} />
    </>
  );
}
