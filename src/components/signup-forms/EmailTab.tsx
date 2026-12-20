import { TextArea } from '@/components/avara/TextArea';
import { TextField } from '@/components/avara/TextField';
import type { FormBuilderState } from '@/hooks/useFormBuilder';
import type { NewsletterForm } from '@/types/newsletter';
import { LogoField } from './LogoField';
import { SectionForm } from './SectionForm';

export function EmailTab({ builder, form }: { builder: FormBuilderState; form: NewsletterForm }) {
  const email = form.confirmation_email;
  const { edit } = builder;
  return (
    <SectionForm title="Confirmation email" section="email" builder={builder}>
      <p className="text-[13px] leading-relaxed text-muted-foreground">People join once they click the button in this email. If they don&apos;t, we remind them once after 24 hours.</p>
      <TextField label="From name" maxLength={120} placeholder={form.audience_name ?? undefined} value={email.from_name} onChange={(from_name) => edit('email', { from_name })} />
      <TextField label="Subject" maxLength={200} value={email.subject} onChange={(subject) => edit('email', { subject })} />
      <TextArea label="Message" value={email.body} onChange={(body) => edit('email', { body })} />
      <TextField label="Button" maxLength={80} value={email.button_label} onChange={(button_label) => edit('email', { button_label })} />
      <LogoField url={email.logo_url} note="Also shown on the form. PNG or JPG, 2 MB at most." builder={builder} placement="confirmation_email" />
    </SectionForm>
  );
}
