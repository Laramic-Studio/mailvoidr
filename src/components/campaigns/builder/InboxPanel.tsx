import { Panel } from '@/components/avara/Panel';
import { WELL } from '@/components/avara/styles';
import { cn } from '@/lib/utils';

/** The row a reader sees in their inbox before opening the email. */
export function InboxPanel({ name, subject, preview }: { name: string; subject: string; preview: string }) {
  const sender = name.trim() || 'From name';
  return (
    <Panel title="In the inbox">
      <div className="px-4 pb-4">
        <div className={cn('flex gap-3 rounded-[1.25rem] p-4', WELL)}>
          <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/15 text-[14px] font-medium text-emerald-700 dark:text-primary">
            {sender.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1 text-[13px]">
            <p className={cn('truncate font-medium', !name.trim() && 'text-muted-foreground')}>{sender}</p>
            <p className={cn('mt-0.5 truncate', !subject.trim() && 'text-muted-foreground')}>{subject.trim() || 'Subject'}</p>
            {preview.trim() && <p className="mt-0.5 line-clamp-2 text-muted-foreground">{preview}</p>}
          </div>
        </div>
      </div>
    </Panel>
  );
}
