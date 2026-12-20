import { Download } from 'lucide-react';
import { Facts } from '@/components/avara/Facts';
import { PillButton } from '@/components/avara/PillButton';
import { Progress } from '@/components/ui/progress';
import type { ImportWizardState } from '@/hooks/useImportWizard';
import { formatCount } from '@/lib/newsletter/format';
import { ImportStep } from './ImportStep';

export function ResultStep({ wizard, onDone }: { wizard: ImportWizardState; onDone: () => void }) {
  const { job, running } = wizard;
  if (!job) return null;
  const done = (job.added_count ?? 0) + (job.updated_count ?? 0) + (job.rejected_count ?? 0) + (job.skipped_suppressed_count ?? 0);
  const problems = (job.rejected_count ?? 0) + (job.skipped_suppressed_count ?? 0) > 0;

  return (
    <ImportStep
      footer={
        <>
          {problems ? <PillButton icon={Download} onClick={() => void wizard.downloadErrors()}>Download problems</PillButton> : <span />}
          <PillButton primary onClick={onDone}>Done</PillButton>
        </>
      }
    >
      <div role="status" className="text-[14px]">
        <p className="font-medium">{running ? 'Importing…' : job.status === 'failed' ? 'The import failed' : 'Import finished'}</p>
        {running && (
          <>
            <Progress className="mt-3 h-1.5" value={job.uploaded_count ? Math.min(100, (done / job.uploaded_count) * 100) : 0} aria-label="Import progress" />
            <p className="mt-2 text-[13px] text-muted-foreground">You can leave this page. We tell you when it&apos;s done.</p>
          </>
        )}
        {!running && job.message && <p className="mt-1 text-[13px] text-muted-foreground">{job.message}</p>}
        {job.status === 'completed' && job.doi_required && <p className="mt-1 text-[13px] text-muted-foreground">New people stay unconfirmed until they click the link we email them.</p>}
      </div>
      <Facts
        className="px-0"
        rows={[
          ['In the file', formatCount(job.uploaded_count)],
          ['Added', formatCount(job.added_count)],
          ['Updated', formatCount(job.updated_count)],
          ['Rejected', formatCount(job.rejected_count)],
          ['Skipped: blank, already listed or unsubscribed', formatCount(job.skipped_suppressed_count)],
        ]}
      />
    </ImportStep>
  );
}
