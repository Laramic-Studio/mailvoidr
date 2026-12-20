import { DRAWER } from '@/components/avara/styles';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useImportWizard } from '@/hooks/useImportWizard';
import type { Audience, NewsletterSettings } from '@/types/newsletter';
import { ColumnsStep } from './import/ColumnsStep';
import { ConsentStep } from './import/ConsentStep';
import { FileStep } from './import/FileStep';
import { ResultStep } from './import/ResultStep';
import { PlanLimitAlert, SubscriberCapNotice } from './SubscriberLimitNotice';

interface ImportWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  audiences: Audience[];
  defaultAudienceId?: string;
  settings?: NewsletterSettings;
  /** Lets someone with no audience make one here. */
  onCreateAudience?: (name: string) => Promise<Audience>;
}

const STEPS = ['Choose a file', 'Match the columns', 'Confirm consent', 'Result'];

function Wizard({ audiences, defaultAudienceId, settings, onCreateAudience, onOpenChange }: Omit<ImportWizardProps, 'open'>) {
  const wizard = useImportWizard(defaultAudienceId ?? audiences[0]?.id ?? '');
  const { step } = wizard;

  return (
    <>
      <header className="px-6 pb-5 pr-14 pt-6">
        <SheetTitle className="text-lg font-medium tracking-tight">Import subscribers</SheetTitle>
        <SheetDescription className="mt-1 text-[13px]" aria-live="polite">Step {step} of {STEPS.length}: {STEPS[step - 1].toLowerCase()}</SheetDescription>
      </header>
      <div className="space-y-4 px-6 empty:hidden [&>*:last-child]:mb-4">
        {step < 4 && <SubscriberCapNotice used={settings?.subscribers_used} limit={settings?.subscriber_limit} />}
        <PlanLimitAlert message={wizard.limit} />
      </div>
      {step === 1 && <FileStep wizard={wizard} audiences={audiences} settings={settings} onCreateAudience={onCreateAudience} />}
      {step === 2 && <ColumnsStep wizard={wizard} />}
      {step === 3 && <ConsentStep wizard={wizard} settings={settings} />}
      {step === 4 && <ResultStep wizard={wizard} onDone={() => onOpenChange(false)} />}
    </>
  );
}

/** A CSV import in a side panel. The content unmounts when it closes, so every import starts fresh. */
export function ImportWizard({ open, onOpenChange, ...wizard }: ImportWizardProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent data-testid="import-drawer" className={DRAWER}>
        <Wizard {...wizard} onOpenChange={onOpenChange} />
      </SheetContent>
    </Sheet>
  );
}
