import { cn } from '@/lib/utils';
import type { TemplateActions } from './BuilderHeader';

function statusOf({ saving, isOlderVersion, isNew }: TemplateActions, unsaved: boolean) {
  if (saving) return { text: 'Saving', pending: true };
  if (isOlderVersion) return { text: 'Older version', pending: true };
  if (unsaved) return { text: 'Not saved', pending: true };
  return { text: isNew ? 'Draft' : 'Saved', pending: false };
}

/** Whether the email on screen is the one that is stored. */
export function SaveStatus({ template, unsaved }: { template: TemplateActions; unsaved: boolean }) {
  const { text, pending } = statusOf(template, unsaved);
  return (
    <span role="status" className="mr-1 hidden items-center gap-2 whitespace-nowrap text-[12.5px] text-muted-foreground lg:flex">
      <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full transition-colors duration-300', pending ? 'bg-amber-500' : 'bg-foreground/25')} />
      {text}
    </span>
  );
}
