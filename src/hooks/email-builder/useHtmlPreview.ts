import { useEffect, useState } from 'react';
import { prepareEmailPreviewHtml } from '@/lib/email-utils';
import { renderTemplatePreview, variablesToRecord } from '@/lib/templates/editor';
import { tidyPlaceholders } from '@/lib/templates/placeholders';
import type { TemplateVariable } from '@/types';

const PAUSE_MS = 350;

/** Written HTML with example values filled in. It follows the typing after a short pause. */
export function useHtmlPreview(code: string, subject: string, variables: TemplateVariable[]) {
  const [settled, setSettled] = useState(code);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(code), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [code]);

  const email = renderTemplatePreview(subject, tidyPlaceholders(settled), variablesToRecord(variables));
  return { subject: email.subject, html: prepareEmailPreviewHtml(email.html ?? '') };
}
