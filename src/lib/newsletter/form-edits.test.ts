import { describe, expect, it } from 'vitest';
import type { NewsletterForm } from '@/types/newsletter';
import { canSave, NO_EDITS, sectionPayload, withEdits } from './form-edits';

const saved = {
  button_label: 'Subscribe',
  redirect_url: 'https://form.test',
  confirmation_email: { from_name: '', subject: 'Confirm', body: 'Hi', button_label: 'Confirm', logo_url: 'new.png' },
  confirmation_page: { message: 'Done', logo_url: null, redirect_url: 'https://page.test' },
} as NewsletterForm;

describe('form edits', () => {
  it('puts edits over the saved form and keeps a newly uploaded logo', () => {
    const form = withEdits(saved, { ...NO_EDITS, email: { subject: 'Join' } });
    expect(form.confirmation_email).toMatchObject({ subject: 'Join', body: 'Hi', logo_url: 'new.png' });
    expect(form.confirmation_page.redirect_url).toBe('https://form.test');
  });

  it('saves and clears the link in both places it can be stored', () => {
    expect(sectionPayload('page', { ...NO_EDITS, page: { redirect_url: ' ' } })).toEqual({ confirmation_page: { redirect_url: null }, redirect_url: null });
    expect(sectionPayload('page', { ...NO_EDITS, page: { message: 'Hey' } })).toEqual({ confirmation_page: { message: 'Hey' } });
  });

  it('needs a change, and refuses emptied text but not an emptied link', () => {
    expect(canSave('form', NO_EDITS)).toBe(false);
    expect(canSave('form', { ...NO_EDITS, form: { button_label: ' ' } })).toBe(false);
    expect(canSave('form', { ...NO_EDITS, form: { captcha_enabled: false } })).toBe(true);
    expect(canSave('page', { ...NO_EDITS, page: { redirect_url: '' } })).toBe(true);
  });
});
