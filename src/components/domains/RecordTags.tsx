import { Check, Minus, X } from 'lucide-react';
import { Tag } from '@/components/avara/Tag';
import type { DomainRecordStatus } from '@/types';

const LOOK = {
  pass: { Icon: Check, className: 'bg-primary/10 text-emerald-700 dark:text-primary', label: 'passed' },
  fail: { Icon: X, className: 'bg-rose-500/10 text-rose-700 dark:text-rose-400', label: 'failed' },
  pending: { Icon: Minus, className: 'text-muted-foreground', label: 'pending' },
};

/** Which of the three DNS checks have passed. */
export function RecordTags({ records }: { records: DomainRecordStatus }) {
  return (
    <div className="flex flex-wrap gap-1">
      {(['ownership', 'spf', 'dkim'] as const).map((key) => {
        const { Icon, className, label } = LOOK[records[key]] ?? LOOK.pending;
        return (
          <Tag key={key} className={className}>
            <Icon aria-hidden className="h-3 w-3" />
            {key.toUpperCase()}
            <span className="sr-only">{label}</span>
          </Tag>
        );
      })}
    </div>
  );
}
