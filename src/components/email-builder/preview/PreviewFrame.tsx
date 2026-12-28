import { Loader2 } from 'lucide-react';
import { SOFT, TRAY } from '@/components/avara/styles';
import { EMAIL_PREVIEW_SANDBOX } from '@/lib/email-utils';
import { cn } from '@/lib/utils';
import type { Device } from '../builder-context';
import { PHONE_WIDTH } from '../layout';

interface PreviewFrameProps {
  device: Device;
  subject: string;
  /** Left out when the editor does not know it. */
  previewText?: string;
  /** Null until it is ready. */
  html: string | null;
  failed?: boolean;
}

/** An email as an inbox opens it. Nothing in it can run. */
export function PreviewFrame({ device, subject, previewText, html, failed = false }: PreviewFrameProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center gap-4 bg-[#F4F4F3] p-3 dark:bg-background">
      <div className={cn(TRAY, 'flex min-h-0 w-full flex-1 flex-col overflow-hidden transition-[max-width] duration-500 motion-reduce:transition-none', SOFT)} style={{ maxWidth: device === 'phone' ? PHONE_WIDTH : 900 }}>
        <div className="shrink-0 border-b border-border/60 px-6 py-4">
          <p className="truncate text-[15px] font-medium tracking-tight">{subject || 'No subject yet'}</p>
          {previewText !== undefined && <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{previewText || 'No preview text. Inboxes will show the first words of the email.'}</p>}
        </div>
        {html === null || failed ? (
          <div className="grid flex-1 place-items-center text-[13px] text-muted-foreground">
            {failed ? 'The preview could not be made. Go back to Edit and try again.' : <Loader2 aria-label="Making the preview" className="h-4 w-4 animate-spin" />}
          </div>
        ) : (
          <iframe title="Email preview" sandbox={EMAIL_PREVIEW_SANDBOX} srcDoc={html} className="min-h-0 w-full flex-1 bg-white" />
        )}
      </div>
    </div>
  );
}
