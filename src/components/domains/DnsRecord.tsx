import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { IconAction } from '@/components/avara/IconAction';
import { Tag } from '@/components/avara/Tag';
import { WELL } from '@/components/avara/styles';
import { toastFailure } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { DomainDnsRecord } from '@/types';

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => setCopied(true),
      () => toastFailure('Could not copy. Select the text and copy it yourself.'),
    );

  return (
    <div>
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <div className="mt-0.5 flex items-start justify-between gap-2">
        <code className="min-w-0 break-all py-1.5 font-code text-[12.5px]">{value}</code>
        <IconAction icon={copied ? Check : Copy} label={copied ? 'Copied' : `Copy ${label.toLowerCase()}`} className={copied ? 'text-primary hover:text-primary' : undefined} onClick={() => void copy()} />
      </div>
    </div>
  );
}

/** One DNS record to add, with its name and value ready to copy. */
export function DnsRecord({ record }: { record: DomainDnsRecord }) {
  return (
    <li className={cn('rounded-[1.25rem] p-4', WELL)}>
      <div className="flex items-center gap-2">
        <Tag>{record.type}</Tag>
        <span className="text-[13px] font-medium">{record.purpose.length <= 5 ? record.purpose.toUpperCase() : record.purpose.charAt(0).toUpperCase() + record.purpose.slice(1)}</span>
      </div>
      {record.note ? <p className="mt-2 text-[12.5px] text-muted-foreground">{record.note}</p> : null}
      <div className="mt-3 space-y-2">
        {/* Host first: most DNS providers add the domain themselves, so pasting the full name doubles it. */}
        <CopyField label="Host" value={record.host ?? record.name} />
        {record.host && record.host !== record.name ? (
          <p className="text-[12px] text-muted-foreground">
            Full name: <span className="font-code">{record.name}</span>
          </p>
        ) : null}
        <CopyField label="Value" value={record.value} />
      </div>
    </li>
  );
}
