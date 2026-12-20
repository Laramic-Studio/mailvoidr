import { SelectField } from '@/components/avara/SelectField';
import { TextField } from '@/components/avara/TextField';
import type { ImportWizardState } from '@/hooks/useImportWizard';
import { formatBytes } from '@/lib/newsletter/format';
import type { Audience, NewsletterSettings } from '@/types/newsletter';
import { FileDrop } from './FileDrop';
import { ImportStep } from './ImportStep';
import { NewAudienceField } from './NewAudienceField';

export function FileStep({ wizard, audiences, settings, onCreateAudience }: {
  wizard: ImportWizardState;
  audiences: Audience[];
  settings?: NewsletterSettings;
  onCreateAudience?: (name: string) => Promise<Audience>;
}) {
  const limit = settings?.max_csv_bytes;
  return (
    <ImportStep>
      {audiences.length === 0 && onCreateAudience ? (
        <NewAudienceField onCreate={onCreateAudience} onCreated={wizard.setAudienceId} />
      ) : (
        audiences.length > 1 && (
          <SelectField label="Import into" placeholder="Choose an audience" value={wizard.audienceId} onValueChange={wizard.setAudienceId} options={audiences.map(({ id, name }) => ({ value: id, label: name }))} />
        )
      )}
      <TextField label="Tag everyone in the file (optional)" placeholder="customers, launch" value={wizard.tags} onChange={wizard.setTags} />
      <FileDrop
        busy={wizard.uploading}
        disabled={!wizard.audienceId}
        hint={limit ? `CSV, up to ${formatBytes(limit)}` : 'CSV'}
        onFile={(file) => void wizard.readFile(file)}
      />
    </ImportStep>
  );
}
