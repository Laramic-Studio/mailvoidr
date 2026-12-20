import { ExternalLink } from 'lucide-react';
import { CodePanel } from '@/components/avara/CodePanel';
import { CopyRow } from '@/components/avara/CopyRow';
import { Panel } from '@/components/avara/Panel';
import { pillClass } from '@/components/avara/pillClass';
import { cn } from '@/lib/utils';
import type { NewsletterForm } from '@/types/newsletter';

export function ShareTab({ form }: { form: NewsletterForm }) {
  const link = form.public_url || `${window.location.origin}/subscribe/${form.slug}`;
  const embed = form.embed_html || `<iframe src="${link}" title="Subscribe" style="width:100%;max-width:480px;height:420px;border:0"></iframe>`;
  return (
    <div className="space-y-5">
      <Panel
        title="Link to the form"
        action={<a href={link} target="_blank" rel="noopener noreferrer" className={cn(pillClass(), 'h-8 px-3.5 text-[12.5px]')}>Open <ExternalLink aria-hidden className="h-3.5 w-3.5" /></a>}
      >
        <dl className="px-6 pb-4"><CopyRow label="Link" value={link} testId="form-link" /></dl>
      </Panel>
      <Panel title="Put it on your website" description="Paste this where the form should appear.">
        <div className="px-4 pb-4"><CodePanel code={embed} language="html" filename="index.html" /></div>
      </Panel>
    </div>
  );
}
