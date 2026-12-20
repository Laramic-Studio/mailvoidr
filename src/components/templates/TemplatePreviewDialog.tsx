import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EMAIL_PREVIEW_SANDBOX } from '@/lib/email-utils';
import { useLastValue } from '@/hooks/useLastValue';

interface TemplatePreviewDialogProps {
  open: boolean;
  preview: { subject?: string | null; html?: string | null } | null;
  title?: string;
  onClose: () => void;
}

export function TemplatePreviewDialog({ open, preview, title = 'Template preview', onClose }: TemplatePreviewDialogProps) {
  const shown = useLastValue(preview);
  const shownTitle = useLastValue(open ? title : null);

  return (
    <Dialog open={open && Boolean(preview)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{shownTitle}</DialogTitle>
          <DialogDescription>{shown?.subject}</DialogDescription>
        </DialogHeader>
        <iframe title={shownTitle ?? title} sandbox={EMAIL_PREVIEW_SANDBOX} className="h-[65vh] w-full rounded-[1.1rem] bg-white ring-1 ring-border" srcDoc={shown?.html ?? ''} />
      </DialogContent>
    </Dialog>
  );
}
