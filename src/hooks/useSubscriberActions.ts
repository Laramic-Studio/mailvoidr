import { useSubscriberMutations } from '@/hooks/useNewsletter';
import { exportSubscriberConsent } from '@/lib/api/newsletter';
import { splitList } from '@/lib/newsletter/draft';
import { saveBlob } from '@/lib/newsletter/download';
import { report } from '@/lib/report';
import { toastError } from '@/lib/toast';

/** What can be done to one subscriber. Each resolves to whether it worked. */
export function useSubscriberActions(audienceId: string, subscriberId: string) {
  const { update, unsubscribe, remove } = useSubscriberMutations(audienceId);

  return {
    pending: update.isPending || unsubscribe.isPending || remove.isPending,
    saveTags: (tags: string) => report(() => update.mutateAsync({ subscriberId, payload: { tags: splitList(tags) } }), 'Tags saved.', 'Could not save the tags.'),
    unsubscribe: () => report(() => unsubscribe.mutateAsync(subscriberId), 'Unsubscribed.', 'Could not unsubscribe this person.'),
    remove: () => report(() => remove.mutateAsync(subscriberId), 'Subscriber deleted.', 'Could not delete this person.'),
    downloadConsent: async () => {
      try {
        saveBlob(await exportSubscriberConsent(audienceId, subscriberId), `consent-${subscriberId}.json`);
      } catch (error) {
        toastError(error, 'Could not download the consent record.');
      }
    },
  };
}

export type SubscriberActions = ReturnType<typeof useSubscriberActions>;
