import { Loader2 } from 'lucide-react';
import { SOFT, TRAY } from '@/components/avara/styles';
import { useEmailPreview } from '@/hooks/email-builder/useEmailPreview';
import { EMAIL_PREVIEW_SANDBOX } from '@/lib/email-utils';
import { cn } from '@/lib/utils';
import { useBuilder } from '../builder-context';
import { PHONE_WIDTH } from '../layout';

/** The finished email, exactly as it is sent, with example values in place of the variables. */
export function PreviewPane({ subject }: { subject: string }) {
  const { doc, device, variables } = useBuilder();
  const preview = useEmailPreview(doc, subject, variables);

  return (
    <div className="absolute inset-0 flex flex-col items-center gap-4 bg-[#F4F4F3] p-4 dark:bg-background sm:p-6">
      <div className={cn(TRAY, 'flex min-h-0 w-full flex-1 flex-col overflow-hidden transition-[max-width] duration-500 motion-reduce:transition-none', SOFT)} style={{ maxWidth: device === 'phone' ? PHONE_WIDTH : 900 }}>
        <div className="shrink-0 border-b border-border/60 px-6 py-4">
          <p className="truncate text-[15px] font-medium tracking-tight">{preview.subject || 'No subject yet'}</p>
          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{preview.previewText || 'No preview text. Inboxes will show the first words of the email.'}</p>
        </div>
        {preview.html === null || preview.failed ? (
          <div className="grid flex-1 place-items-center text-[13px] text-muted-foreground">
            {preview.failed ? 'The preview could not be made. Go back to Edit and try again.' : <Loader2 aria-label="Making the preview" className="h-4 w-4 animate-spin" />}
          </div>
        ) : (
          <iframe title="Email preview" sandbox={EMAIL_PREVIEW_SANDBOX} srcDoc={preview.html} className="min-h-0 w-full flex-1 bg-white" />
        )}
      </div>
    </div>
  );
}
