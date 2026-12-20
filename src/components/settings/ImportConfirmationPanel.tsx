import { useState } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useNewsletterSettingsMutations } from '@/hooks/useNewsletter';
import { formatShortDate } from '@/lib/newsletter/format';
import { toastError, toastSuccess } from '@/lib/toast';
import type { NewsletterSettings } from '@/types/newsletter';
import { SettingRow } from './SettingRow';

const ATTESTATION = 'I confirm everyone added through the API or a CSV agreed to receive email from us, and I can show proof if asked.';

/** Whether people added by API or CSV must confirm first. Turning it off needs a signed statement. */
export function ImportConfirmationPanel({ settings }: { settings: NewsletterSettings }) {
  const { update } = useNewsletterSettingsMutations();
  const [asking, setAsking] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const { doi_for_imports: imports, doi_imports_editable: editable, doi_imports_disabled_by: offBy } = settings;
  const known = imports !== undefined || editable !== undefined;

  const ask = () => {
    setAgreed(false);
    setAsking(true);
  };

  const save = async (on: boolean) => {
    try {
      await update.mutateAsync({ doi_for_imports: on, attestation: on ? undefined : ATTESTATION });
      setAsking(false);
      toastSuccess(on ? 'Imported people will be asked to confirm.' : 'Imported people no longer need to confirm.');
    } catch (error) {
      toastError(error, 'Could not save this setting.');
    }
  };

  return (
    <Panel title="Confirmation emails" description={`People confirm before they get campaigns. Anyone who doesn't is removed after ${settings.pending_purge_days ?? 30} days.`}>
      <div className="pb-2">
        <SettingRow title="Signup forms" description="Everyone who signs up through a form must confirm">
          <span className="text-[13px] text-muted-foreground">Always on</span>
        </SettingRow>
        {known && (
          <SettingRow
            title="API and CSV imports"
            description={
              editable === false
                ? 'Required on the free plan'
                : imports === false && offBy?.name
                  ? `Turned off by ${offBy.name} on ${formatShortDate(offBy.at)}`
                  : 'Imported people stay pending until they confirm'
            }
          >
            <Switch
              aria-label="Confirmation emails for API and CSV imports"
              checked={imports !== false}
              disabled={editable === false || update.isPending}
              onCheckedChange={(on) => (on ? void save(true) : ask())}
            />
          </SettingRow>
        )}
        {offBy?.text && <p className="px-6 pb-4 text-[12.5px] leading-relaxed text-muted-foreground">They confirmed: “{offBy.text}”</p>}
      </div>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Skip confirmation for imports?</DialogTitle>
            <DialogDescription className="text-[13px]">People added by API or CSV get campaigns right away. Signup forms still ask.</DialogDescription>
          </DialogHeader>
          <label className="flex items-start gap-3 text-[13px] leading-relaxed">
            <input type="checkbox" className="mt-1 accent-primary" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            <span>{ATTESTATION}</span>
          </label>
          <DialogFooter>
            <PillButton onClick={() => setAsking(false)}>Keep it on</PillButton>
            <PillButton primary busy={update.isPending} disabled={!agreed || update.isPending} onClick={() => void save(false)}>
              Skip confirmation
            </PillButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Panel>
  );
}
