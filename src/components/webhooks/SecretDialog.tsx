import { CopyAction } from '@/components/avara/CopyAction';
import { PillButton } from '@/components/avara/PillButton';
import { WELL } from '@/components/avara/styles';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLastValue } from '@/hooks/useLastValue';
import { cn } from '@/lib/utils';

/** Shows a new signing secret, the only time it can be read. */
export function SecretDialog({ secret, onClose }: { secret: string | null; onClose: () => void }) {
  const shown = useLastValue(secret) ?? '';

  return (
    <Dialog open={Boolean(secret)} onOpenChange={(open) => !open && onClose()}>
      {/* A stray click outside must not lose a secret that can't be shown again. */}
      <DialogContent className="max-w-md" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Copy your signing secret</DialogTitle>
          <DialogDescription className="text-[13px]">
            Your app uses it to check that a message really came from MailVoidr. You can't see it again after this.
          </DialogDescription>
        </DialogHeader>
        <div className={cn('flex items-center gap-2 rounded-[1.25rem] py-2 pl-4 pr-2', WELL)}>
          <span data-testid="webhook-secret" className="min-w-0 flex-1 break-all font-code text-[12.5px]">{shown}</span>
          <CopyAction text={shown} label="signing secret" />
        </div>
        <a href="/docs/webhooks#verify" target="_blank" rel="noreferrer" className="w-fit text-[13px] underline underline-offset-4">
          How to check the signature
        </a>
        <DialogFooter>
          <PillButton primary onClick={onClose}>Done</PillButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
