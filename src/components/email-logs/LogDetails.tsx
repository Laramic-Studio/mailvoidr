import { StatusPill } from '@/components/avara/StatusPill';
import { CodePanel } from '@/components/avara/CodePanel';
import { WELL } from '@/components/avara/styles';
import { cn } from '@/lib/utils';
import type { EmailSendLog, EmailSendRecipientDelivery, EmailSendTimelineEvent } from '@/types';
import { formatTimestamp } from './formatTimestamp';

const HEADING = 'mb-3 text-[13px] font-medium';

function Timeline({ events }: { events: EmailSendTimelineEvent[] }) {
  if (events.length === 0) return <p className="text-[13px] text-muted-foreground">No events recorded yet.</p>;

  return (
    <ol>
      {events.map((event, index) => (
        <li key={`${event.event}-${event.occurred_at}-${index}`} className="relative pb-5 pl-6 last:pb-0">
          {index < events.length - 1 && <span aria-hidden className="absolute bottom-0 left-[3.5px] top-3 w-px bg-border" />}
          <span aria-hidden className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-primary" />
          <p className="text-[13.5px]">{event.label}</p>
          <p className="mt-0.5 text-[12px] tabular-nums text-muted-foreground">{formatTimestamp(event.occurred_at)}</p>
        </li>
      ))}
    </ol>
  );
}

function Recipients({ recipients }: { recipients: EmailSendRecipientDelivery[] }) {
  return (
    <ul data-testid="log-recipients" className="space-y-2">
      {recipients.map((recipient) => (
        <li key={`${recipient.type}-${recipient.address}`} className={cn('space-y-1.5 rounded-2xl px-4 py-3 text-[13px]', WELL)}>
          <div className="flex items-center justify-between gap-3">
            <span className="break-all">
              {recipient.address}
              {recipient.type !== 'to' && <span className="ml-1.5 text-[11.5px] uppercase text-muted-foreground">{recipient.type}</span>}
            </span>
            <StatusPill status={recipient.status} />
          </div>
          {recipient.response && <p className="break-all font-code text-[11.5px] text-muted-foreground">{recipient.response}</p>}
          {recipient.attempts > 1 && <p className="text-[12px] text-muted-foreground">{recipient.attempts} attempts</p>}
        </li>
      ))}
    </ul>
  );
}

export function LogDetails({ log, timeline }: { log: EmailSendLog; timeline: EmailSendTimelineEvent[] }) {
  const facts: [string, string][] = [
    ['To', log.recipients.join(', ') || log.recipient || '—'],
    ['From', log.from],
    ['Sent by', log.sent_by ?? '—'],
    ['Domain', log.domain],
    ['Source', log.source],
    ['Message ID', log.message_id ?? log.id],
    ['Response', log.response ?? '—'],
  ];

  return (
    <div className="space-y-8">
      <section>
        <h4 className={HEADING}>Timeline</h4>
        <Timeline events={timeline} />
      </section>
      <dl className={cn('space-y-3 rounded-[1.25rem] p-5 text-[13px]', WELL)}>
        {facts.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[92px_1fr] gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-all">{value}</dd>
          </div>
        ))}
      </dl>
      {log.delivery && log.delivery.length > 0 && (
        <section>
          <h4 className={HEADING}>Recipients</h4>
          <Recipients recipients={log.delivery} />
        </section>
      )}
      <section>
        <h4 className={HEADING}>Raw event</h4>
        <CodePanel language="json" filename="email-event.json" code={JSON.stringify({ email_send: log, timeline }, null, 2)} />
      </section>
    </div>
  );
}
