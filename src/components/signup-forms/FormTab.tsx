import { isRecaptchaEnabled } from '@/components/auth/RecaptchaField';
import { TextArea } from '@/components/avara/TextArea';
import { TextField } from '@/components/avara/TextField';
import type { FormBuilderState } from '@/hooks/useFormBuilder';
import type { NewsletterForm } from '@/types/newsletter';
import { SectionForm } from './SectionForm';
import { SwitchRow } from './SwitchRow';

export function FormTab({ builder, form }: { builder: FormBuilderState; form: NewsletterForm }) {
  const { edit, canEdit } = builder;
  return (
    <SectionForm title="Form" section="form" builder={builder}>
      <SwitchRow label="Ask for a first name" checked={form.first_name_enabled} disabled={!canEdit} onChange={(first_name_enabled) => edit('form', { first_name_enabled })} />
      {isRecaptchaEnabled() && (
        <SwitchRow label="Captcha" note="Asks people to prove they aren't a robot." checked={form.captcha_enabled} disabled={!canEdit} onChange={(captcha_enabled) => edit('form', { captcha_enabled })} />
      )}
      <TextArea label="What people agree to" rows={3} value={form.consent_text} onChange={(consent_text) => edit('form', { consent_text })} note="Saved with every signup as proof of consent." />
      <TextField label="Button" maxLength={80} value={form.button_label} onChange={(button_label) => edit('form', { button_label })} />
    </SectionForm>
  );
}
