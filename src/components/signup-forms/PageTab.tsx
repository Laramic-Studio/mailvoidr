import { TextArea } from '@/components/avara/TextArea';
import { TextField } from '@/components/avara/TextField';
import type { FormBuilderState } from '@/hooks/useFormBuilder';
import type { NewsletterForm } from '@/types/newsletter';
import { LogoField } from './LogoField';
import { SectionForm } from './SectionForm';

export function PageTab({ builder, form }: { builder: FormBuilderState; form: NewsletterForm }) {
  const page = form.confirmation_page;
  const { edit } = builder;
  return (
    <SectionForm title="Thank-you page" section="page" builder={builder}>
      <TextArea label="Message" rows={3} value={page.message} onChange={(message) => edit('page', { message })} />
      <TextField
        label="Continue button link (optional)"
        type="url"
        placeholder="https://example.com/welcome"
        value={page.redirect_url ?? ''}
        onChange={(redirect_url) => edit('page', { redirect_url })}
        note="Without a link there is no button."
      />
      <LogoField url={page.logo_url} note="PNG or JPG, 2 MB at most." builder={builder} placement="confirmation_page" />
    </SectionForm>
  );
}
