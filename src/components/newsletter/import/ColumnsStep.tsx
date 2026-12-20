import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { FormSelect } from '@/components/form/FormSelect';
import type { ImportWizardState } from '@/hooks/useImportWizard';
import { COLUMN_ROLES } from '@/lib/newsletter/import-columns';
import type { ImportColumnRole } from '@/types/newsletter';
import { ImportStep } from './ImportStep';

export function ColumnsStep({ wizard }: { wizard: ImportWizardState }) {
  const { columns, job, hasEmail, setColumn, setStep } = wizard;
  const sample = (index: number) => (job?.preview_rows ?? []).map((row) => row[index]).filter(Boolean).slice(0, 3).join(', ');

  return (
    <ImportStep
      footer={
        <>
          <PillButton onClick={() => setStep(1)}>Back</PillButton>
          <div className="flex items-center gap-3">
            {!hasEmail && <span className="text-[12.5px] text-muted-foreground">Choose the email column.</span>}
            <PillButton primary disabled={!hasEmail} onClick={() => setStep(3)} data-testid="import-next">Continue</PillButton>
          </div>
        </>
      }
    >
      <ul className="divide-y divide-foreground/[0.06]">
        {columns.map((column, index) => (
          <li key={column.header} className="grid items-center gap-x-4 gap-y-2 py-3.5 sm:grid-cols-[1fr_11rem]">
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-medium">{column.header}</p>
              <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{sample(index) || 'Empty'}</p>
            </div>
            <FormSelect ariaLabel={`What ${column.header} holds`} value={column.role} onValueChange={(role) => setColumn(column.header, { role: role as ImportColumnRole })} options={COLUMN_ROLES} />
            {column.role === 'custom_field' && (
              <TextField label="Field name" className="sm:col-span-2" placeholder="company" value={column.field_name ?? ''} onChange={(field_name) => setColumn(column.header, { field_name })} />
            )}
          </li>
        ))}
      </ul>
    </ImportStep>
  );
}
