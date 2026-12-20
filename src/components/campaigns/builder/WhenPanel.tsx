import { Panel } from '@/components/avara/Panel';
import { PillTabs } from '@/components/avara/PillTabs';
import { SelectField } from '@/components/avara/SelectField';
import { TextField } from '@/components/avara/TextField';
import type { useCampaignSend } from '@/hooks/useCampaignSend';
import { zoneOptions } from '@/lib/time-zones';

const WHEN = [{ value: 'now', label: 'Now' }, { value: 'later', label: 'Later' }];
/** Today as the date field writes it, in this browser's own zone. */
const today = () => new Date().toLocaleDateString('en-CA');

export function WhenPanel({ sending }: { sending: ReturnType<typeof useCampaignSend> }) {
  return (
    <Panel
      title="When"
      className={sending.later ? undefined : 'pb-2'}
      action={<PillTabs label="When to send" items={WHEN} value={sending.later ? 'later' : 'now'} onChange={(value) => sending.setLater(value === 'later')} testId="campaign-when" />}
    >
      {sending.later && (
        <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
          <TextField label="Date" type="date" min={today()} value={sending.date} onChange={sending.setDate} />
          <TextField label="Time" type="time" value={sending.time} onChange={sending.setTime} />
          <SelectField label="Time zone" className="sm:col-span-2" value={sending.timezone} onValueChange={sending.setTimezone} options={zoneOptions(sending.timezone)} />
        </div>
      )}
    </Panel>
  );
}
