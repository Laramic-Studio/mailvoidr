import { useState } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { WELL } from '@/components/avara/styles';
import { Checkbox } from '@/components/ui/checkbox';
import type { ImportWizardState } from '@/hooks/useImportWizard';
import { doiImportCopy } from '@/lib/newsletter/format';
import { cn } from '@/lib/utils';
import type { NewsletterSettings } from '@/types/newsletter';
import { ImportStep } from './ImportStep';

export function ConsentStep({ wizard, settings }: { wizard: ImportWizardState; settings?: NewsletterSettings }) {
  const [agreed, setAgreed] = useState(false);
  return (
    <ImportStep
      footer={
        <>
          <PillButton onClick={() => wizard.setStep(2)}>Back</PillButton>
          <PillButton primary busy={wizard.starting} disabled={!agreed || wizard.starting} onClick={() => void wizard.start()} data-testid="import-start">Import</PillButton>
        </>
      }
    >
      <label className={cn('flex cursor-pointer items-start gap-3.5 rounded-[1.25rem] p-5 text-[14px] leading-relaxed', WELL)}>
        <Checkbox checked={agreed} onCheckedChange={(value) => setAgreed(value === true)} className="mt-1" data-testid="import-consent" />
        I confirm everyone in this file agreed to receive email from us, and I can show proof if asked.
      </label>
      <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{doiImportCopy(settings)}</p>
    </ImportStep>
  );
}
