import type { ReactNode } from 'react';
import { Panel } from '@/components/avara/Panel';
import { WELL } from '@/components/avara/styles';
import { InboxPanel } from '@/components/campaigns/builder/InboxPanel';
import { cn } from '@/lib/utils';
import type { NewsletterForm } from '@/types/newsletter';

const Logo = ({ url }: { url: string | null }) => (url ? <img src={url} alt="" className="mb-4 h-9 max-w-40 object-contain object-left" /> : null);
const Field = ({ children }: { children: string }) => <span className="block rounded-md bg-card px-3 py-2.5 text-muted-foreground ring-1 ring-inset ring-foreground/10">{children}</span>;
const Button = ({ children }: { children: string }) => <span className="block truncate rounded-md bg-primary px-3 py-2.5 text-center font-medium text-primary-foreground">{children}</span>;

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel title={title}>
      <div className="px-4 pb-4">
        <div className={cn('space-y-3 rounded-[1.25rem] p-5 text-[13.5px] leading-relaxed [overflow-wrap:anywhere]', WELL)}>{children}</div>
      </div>
    </Panel>
  );
}

/** What people see at the step being edited. */
export function FormPreview({ form, tab }: { form: NewsletterForm; tab: string }) {
  const { confirmation_email: email, confirmation_page: page } = form;
  if (tab === 'email') {
    return (
      <div className="space-y-5">
        <InboxPanel name={email.from_name || form.audience_name || ''} subject={email.subject} preview={email.body} />
        <Page title="The email">
          <Logo url={email.logo_url} />
          <p className="whitespace-pre-wrap">{email.body}</p>
          <Button>{email.button_label}</Button>
        </Page>
      </div>
    );
  }
  if (tab === 'page') {
    return (
      <Page title="After they confirm">
        <Logo url={page.logo_url} />
        <p className="text-[17px] font-medium tracking-tight">You are confirmed</p>
        <p className="whitespace-pre-wrap">{page.message}</p>
        {page.redirect_url?.trim() && <Button>Continue</Button>}
      </Page>
    );
  }
  return (
    <Page title="What people see">
      <Logo url={email.logo_url} />
      <p className="text-[17px] font-medium tracking-tight">{form.name}</p>
      {form.first_name_enabled && <Field>Name</Field>}
      <Field>Email</Field>
      <p className="text-[12.5px] text-muted-foreground">{form.consent_text}</p>
      <Button>{form.button_label}</Button>
    </Page>
  );
}
