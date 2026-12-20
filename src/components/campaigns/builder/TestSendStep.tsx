import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { FOCUS } from '@/components/avara/styles';
import { TextField } from '@/components/avara/TextField';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { isEmailAddress } from '@/lib/newsletter/format';
import { report } from '@/lib/report';
import { toastError } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { StepFooter } from './StepFooter';

const MAX = 5;

export function TestSendStep({ builder }: { builder: CampaignBuilderState }) {
  const { test } = useCampaignMutations();
  const [emails, setEmails] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const full = emails.length >= MAX;

  const add = (event: FormEvent) => {
    event.preventDefault();
    const email = typed.trim();
    if (!isEmailAddress(email)) return toastError(null, 'Enter a valid email.');
    if (!emails.includes(email)) setEmails([...emails, email]);
    setTyped('');
  };

  const send = async () => {
    // An address typed but not added is still meant to get the test.
    const last = typed.trim();
    if (last && !isEmailAddress(last)) return toastError(null, 'Enter a valid email.');
    const to = [...new Set(last ? [...emails, last] : emails)];
    if (to.length === 0 || (await report(() => test.mutateAsync({ id: builder.campaign.id, emails: to }), 'Test sent.', 'Could not send the test.'))) builder.next();
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Panel title="Send yourself a test" description="Up to 5 addresses. Tests aren't counted in the report.">
        <form onSubmit={add} className="flex flex-wrap items-end gap-3 px-6 pb-5">
          <TextField label="Email address" type="email" placeholder="you@example.com" value={typed} onChange={setTyped} disabled={full} className="min-w-0 flex-1 basis-60" />
          <PillButton type="submit" disabled={full || !typed.trim()} className="h-11 px-5">Add</PillButton>
        </form>
        {emails.length > 0 && (
          <ul className="flex flex-wrap gap-2 px-6 pb-6">
            {emails.map((email) => (
              <li key={email} className="inline-flex min-w-0 items-center gap-1 rounded-full bg-foreground/[0.06] py-1 pl-3.5 pr-1 text-[13px]">
                <span className="truncate">{email}</span>
                <button type="button" aria-label={`Remove ${email}`} onClick={() => setEmails(emails.filter((item) => item !== email))} className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground', FOCUS)}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <StepFooter onBack={builder.back} onNext={() => void send()} busy={test.isPending} label={emails.length > 0 || typed.trim() ? 'Send test' : 'Skip'} />
    </div>
  );
}
