import { tidyPlaceholders } from '@/lib/templates/placeholders';
import { toMjml } from './mjml';
import { fillOwnHtml } from './own-html';
import type { EmailDocument } from './types';

/** The finished email. MJML writes the HTML that Outlook, Gmail and Apple Mail agree on; it is large, so it loads on first use. */
export async function compileEmail(document: EmailDocument): Promise<string> {
  const { default: mjml2html } = await import('mjml-browser');
  return tidyPlaceholders(fillOwnHtml(mjml2html(toMjml(document), { validationLevel: 'soft' }).html));
}
