import type { FormEvent, ReactNode } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import type { FormBuilderState } from '@/hooks/useFormBuilder';
import type { FormSection } from '@/lib/newsletter/form-edits';

/** One tab's fields with its own save button. */
export function SectionForm({ title, section, builder, children }: { title: string; section: FormSection; builder: FormBuilderState; children: ReactNode }) {
  const save = (event: FormEvent) => {
    event.preventDefault();
    void builder.save(section);
  };

  return (
    <Panel title={title}>
      <form onSubmit={save}>
        <fieldset disabled={!builder.canEdit} className="space-y-4 px-6 pb-6">
          {children}
          {builder.canEdit && <PillButton type="submit" primary busy={builder.saving} disabled={!builder.canSave(section)} data-testid="form-save">Save</PillButton>}
        </fieldset>
      </form>
    </Panel>
  );
}
