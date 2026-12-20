import { useState } from 'react';
import { rememberNewsletterImport } from '@/components/newsletter/NewsletterImportWatcher';
import { useImportJob, useImportMutations } from '@/hooks/useNewsletter';
import { downloadImportErrors } from '@/lib/api/newsletter';
import { splitList } from '@/lib/newsletter/draft';
import { saveBlob } from '@/lib/newsletter/download';
import { importFinishedCopy, subscriberPlanLimitMessage } from '@/lib/newsletter/format';
import { guessColumns } from '@/lib/newsletter/import-columns';
import { toastError, toastSuccess } from '@/lib/toast';
import type { ImportColumn, NewsletterImport } from '@/types/newsletter';

const running = (job: NewsletterImport | null) => job?.status === 'processing' || job?.status === 'pending';

/** Brings a CSV into an audience: upload, say what each column is, confirm consent, then watch it run. */
export function useImportWizard(firstAudienceId: string) {
  const { upload, commit } = useImportMutations();
  const [step, setStep] = useState(1);
  const [audienceId, setAudienceId] = useState(firstAudienceId);
  const [tags, setTags] = useState('');
  const [columns, setColumns] = useState<ImportColumn[]>([]);
  const [job, setJob] = useState<NewsletterImport | null>(null);
  const [limit, setLimit] = useState<string | null>(null);
  const poll = useImportJob(job?.id ?? null, step === 4 && running(job));
  const current = poll.data?.import ?? job;

  const fail = (error: unknown, message: string) => {
    const full = subscriberPlanLimitMessage(error);
    if (full) setLimit(full);
    else toastError(error, message);
  };

  return {
    step, setStep, audienceId, setAudienceId, tags, setTags, columns, limit,
    job: current,
    running: running(current),
    uploading: upload.isPending,
    starting: commit.isPending,
    hasEmail: columns.some((column) => column.role === 'email'),
    setColumn: (header: string, patch: Partial<ImportColumn>) => setColumns((all) => all.map((column) => (column.header === header ? { ...column, ...patch } : column))),
    readFile: async (file: File) => {
      setLimit(null);
      try {
        const result = await upload.mutateAsync({ audienceId, file, tags: splitList(tags) });
        setJob(result.import);
        setColumns(guessColumns(result.import.headers));
        setStep(2);
      } catch (error) {
        fail(error, 'Could not read that file.');
      }
    },
    start: async () => {
      if (!job) return;
      setLimit(null);
      try {
        const { import: started } = await commit.mutateAsync({ importId: job.id, columns });
        setJob(started);
        setStep(4);
        if (running(started)) {
          rememberNewsletterImport(started.id);
          toastSuccess('Import started. You can leave this page.');
        } else if (started.status === 'completed') toastSuccess(importFinishedCopy(started));
      } catch (error) {
        fail(error, 'Could not start the import.');
      }
    },
    downloadErrors: async () => {
      if (!current) return;
      if (current.error_report_url?.startsWith('http')) return void window.open(current.error_report_url, '_blank', 'noopener');
      try {
        saveBlob(await downloadImportErrors(current.id), 'import-errors.csv');
      } catch (error) {
        toastError(error, 'Could not download the list of problems.');
      }
    },
  };
}

export type ImportWizardState = ReturnType<typeof useImportWizard>;
