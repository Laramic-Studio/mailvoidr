import { useMemo } from 'react';
import { WELL } from '@/components/avara/styles';
import { EMAIL_PREVIEW_SANDBOX, prepareEmailPreviewHtml } from '@/lib/email-utils';
import { cn } from '@/lib/utils';

/** An email's HTML as a reader sees it, shut off from the dashboard around it. */
export function EmailFrame({ html, narrow, className }: { html: string; narrow?: boolean; className?: string }) {
  const doc = useMemo(() => prepareEmailPreviewHtml(html), [html]);
  return (
    <div className={cn('flex h-full min-h-[560px] rounded-[1.25rem] p-2 sm:p-3', WELL, className)}>
      <iframe
        title="Email preview"
        sandbox={EMAIL_PREVIEW_SANDBOX}
        srcDoc={doc}
        referrerPolicy="no-referrer"
        className={cn('mx-auto w-full rounded-[0.9rem] bg-white transition-[max-width] duration-500 motion-reduce:transition-none', narrow ? 'max-w-[390px]' : 'max-w-[1400px]')}
      />
    </div>
  );
}
