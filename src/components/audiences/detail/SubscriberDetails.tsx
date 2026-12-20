import { useState } from 'react';
import { Download } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useSubscriberActions } from '@/hooks/useSubscriberActions';
import { manualResubscribeBlocked } from '@/lib/newsletter/format';
import type { SubscriberDetail } from '@/types/newsletter';
import { ConsentLog } from './ConsentLog';

const HEADING = 'mb-3 text-[13px] font-medium';

export function SubscriberDetails({ audienceId, person, onDeleted }: { audienceId: string; person: SubscriberDetail; onDeleted: () => void }) {
  const canEdit = useCanEdit();
  const actions = useSubscriberActions(audienceId, person.id);
  const saved = person.tags.join(', ');
  const [tags, setTags] = useState(saved);
  const [deleting, setDeleting] = useState(false);

  return (
    <>
      <div className="flex-1 space-y-8 overflow-y-auto px-6 pb-6">
        {manualResubscribeBlocked(person.status) && (
          <p className="text-[13px] leading-relaxed text-muted-foreground">You can&apos;t subscribe this person again yourself. They can sign up again through a form.</p>
        )}
        <form onSubmit={(event) => { event.preventDefault(); void actions.saveTags(tags); }} className="flex items-end gap-3">
          <TextField label="Tags" placeholder="customers, launch" value={tags} onChange={setTags} disabled={!canEdit} className="min-w-0 flex-1" />
          {canEdit && <PillButton type="submit" disabled={actions.pending || tags === saved} className="h-11 px-5">Save</PillButton>}
        </form>
        <section>
          <h3 className={HEADING}>Campaigns</h3>
          {person.activity.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">Nothing sent to them yet.</p>
          ) : (
            <ul className="divide-y divide-foreground/[0.06] text-[13.5px]">
              {person.activity.map((item) => (
                <li key={item.campaign_id} className="flex justify-between gap-4 py-2.5">
                  <span className="truncate">{item.campaign_name}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{item.clicks === 1 ? '1 click' : `${item.clicks} clicks`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h3 className={HEADING}>How they agreed to get email</h3>
          <ConsentLog entries={person.consent_log} />
        </section>
      </div>
      {canEdit && (
        <footer className="flex flex-wrap items-center gap-2 border-t border-border/60 px-6 py-4">
          <PillButton icon={Download} onClick={() => void actions.downloadConsent()}>Consent record</PillButton>
          {(person.status === 'subscribed' || person.status === 'pending') && <PillButton disabled={actions.pending} onClick={() => void actions.unsubscribe()}>Unsubscribe</PillButton>}
          <PillButton onClick={() => setDeleting(true)} className="text-rose-700 dark:text-rose-400 sm:ml-auto">Delete</PillButton>
        </footer>
      )}
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={`Delete ${person.email}?`}
        description="Their personal data is deleted for good. We keep only a scrambled copy of the address, so nobody emails them again by mistake."
        confirmLabel="Delete"
        pending={actions.pending}
        onConfirm={() => void actions.remove().then((done) => done && onDeleted())}
      />
    </>
  );
}
