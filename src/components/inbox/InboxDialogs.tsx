import { Check, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CopyRow } from '@/components/avara/CopyRow';
import { PillButton } from '@/components/avara/PillButton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCopy } from '@/hooks/useCopy';
import type { InboxActions } from '@/hooks/useInboxActions';
import { envFile, testSettings } from '@/lib/smtp-app-snippets';
import type { SandboxInbox } from '@/types';

/** The sandbox SMTP settings, and the question before every email is deleted. */
export function InboxDialogs({ inbox, actions }: { inbox: SandboxInbox; actions: InboxActions }) {
  const { copied, copy } = useCopy();

  return (
    <>
      <Dialog open={actions.showingSmtp} onOpenChange={actions.setShowingSmtp}>
        <DialogContent data-testid="inbox-smtp-dialog" className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sandbox SMTP settings</DialogTitle>
            <DialogDescription className="text-[13px]">
              Email your app sends with these lands here. Nobody receives it.{' '}
              <Link to="/dashboard/smtp" className="text-foreground underline underline-offset-4">
                See code examples
              </Link>
            </DialogDescription>
          </DialogHeader>
          <dl className="min-w-0 divide-y divide-foreground/[0.06]">
            <CopyRow label="Host" value={inbox.smtp_host} />
            <CopyRow label="Port" value={String(inbox.smtp_port)} />
            <CopyRow label="Username" value={inbox.username} />
            <CopyRow secret label="Password" value={inbox.password} />
          </dl>
          <DialogFooter>
            <PillButton onClick={() => actions.setShowingSmtp(false)}>Close</PillButton>
            <PillButton primary icon={copied ? Check : Copy} onClick={() => void copy(envFile(testSettings(inbox)))}>
              {copied ? 'Copied' : 'Copy as .env'}
            </PillButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={actions.clearing}
        onClose={() => actions.setClearing(false)}
        title="Delete all emails?"
        description="Every email in this sandbox inbox is deleted for the whole workspace. This can't be undone."
        confirmLabel="Delete all"
        pending={actions.clearPending}
        onConfirm={() => void actions.clear()}
        confirmTestId="inbox-clear-confirm"
      />
    </>
  );
}
