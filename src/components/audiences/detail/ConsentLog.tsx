import { WELL } from '@/components/avara/styles';
import { formatShortDate } from '@/lib/newsletter/format';
import { statusLabel } from '@/lib/newsletter/status';
import { cn } from '@/lib/utils';
import type { ConsentLogEntry } from '@/types/newsletter';

const factsOf = (entry: ConsentLogEntry) =>
  ([
    ['Confirmed', entry.confirmed_at && formatShortDate(entry.confirmed_at)],
    ['Confirmed from', entry.confirmed_ip],
    ['IP address', entry.ip],
    ['Browser', entry.user_agent],
    ['Form', entry.form_id],
    ['Import', entry.import_id],
    ['Consent text', entry.consent_text_version && `Version ${entry.consent_text_version}`],
  ] as const).filter(([, value]) => value);

/** Proof of consent, newest entry as the server orders it. Only what was recorded is listed. */
export function ConsentLog({ entries }: { entries: ConsentLogEntry[] }) {
  if (entries.length === 0) return <p className="text-[13px] text-muted-foreground">Nothing recorded yet.</p>;
  return (
    <ul className="space-y-3">
      {entries.map((entry, index) => (
        <li key={`${entry.timestamp}-${index}`} className={cn('rounded-[1.25rem] px-5 py-4 text-[13px]', WELL)}>
          <p className="font-medium">{entry.source ? statusLabel(entry.source) : 'Recorded'} · {formatShortDate(entry.timestamp)}</p>
          <dl className="mt-2 space-y-1.5">
            {factsOf(entry).map(([label, value]) => (
              <div key={label} className="grid grid-cols-[104px_1fr] gap-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="[overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}
