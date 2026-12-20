import type { NewsletterForm, NewsletterFormEmail, NewsletterFormPage } from '@/types/newsletter';

/** Unsaved changes to a signup form, kept apart per tab so saving one leaves the others alone. */
export interface FormEdits {
  form: Partial<Pick<NewsletterForm, 'first_name_enabled' | 'button_label' | 'consent_text' | 'captcha_enabled'>>;
  email: Partial<Omit<NewsletterFormEmail, 'logo_url'>>;
  page: Partial<Omit<NewsletterFormPage, 'logo_url'>>;
}

export type FormSection = keyof FormEdits;

export const NO_EDITS: FormEdits = { form: {}, email: {}, page: {} };

/** The saved form with the unsaved changes on top, as the fields and the preview show it. */
export function withEdits(saved: NewsletterForm, edits: FormEdits): NewsletterForm {
  return {
    ...saved,
    ...edits.form,
    confirmation_email: { ...saved.confirmation_email, ...edits.email },
    // The link can be stored in two places, and the form's own wins when both are set.
    confirmation_page: { ...saved.confirmation_page, redirect_url: saved.redirect_url || saved.confirmation_page.redirect_url, ...edits.page },
  };
}

/** What to send to save one tab. */
export function sectionPayload(section: FormSection, edits: FormEdits) {
  if (section === 'form') return edits.form;
  if (section === 'email') return { confirmation_email: edits.email };
  if (!('redirect_url' in edits.page)) return { confirmation_page: edits.page };
  const link = edits.page.redirect_url?.trim() || null;
  return { confirmation_page: { ...edits.page, redirect_url: link }, redirect_url: link };
}

/** Whether a tab has something to save, and nothing was emptied that must have text. */
export function canSave(section: FormSection, edits: FormEdits): boolean {
  const changes = Object.entries(edits[section]);
  return changes.length > 0 && changes.every(([field, value]) => field === 'redirect_url' || typeof value !== 'string' || value.trim() !== '');
}
