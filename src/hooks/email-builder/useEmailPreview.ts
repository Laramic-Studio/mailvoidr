import { useEffect, useState } from 'react';
import { compileEmail } from '@/lib/email-builder/compile';
import type { EmailDocument } from '@/lib/email-builder/types';
import { renderTemplatePreview, variablesToRecord } from '@/lib/templates/editor';
import type { TemplateVariable } from '@/types';

/** The finished email with example values filled in. `html` is null until it is ready. */
export function useEmailPreview(doc: EmailDocument, subject: string, variables: TemplateVariable[]) {
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const values = variablesToRecord(variables);

  useEffect(() => {
    let current = true;
    setFailed(false);
    compileEmail(doc)
      .then((compiled) => { if (current) setHtml(compiled); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [doc]);

  const email = renderTemplatePreview(subject, html, values);
  return { failed, html: email.html, subject: email.subject, previewText: renderTemplatePreview(doc.previewText, null, values).subject };
}
