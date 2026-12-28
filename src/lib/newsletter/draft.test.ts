import { describe, expect, it } from 'vitest';
import type { Campaign } from '@/types/newsletter';
import { contentPatch, draftFrom, emailMissing, splitList, splitMailbox } from './draft';

const campaign = { include_tags: ['a', 'b'], exclude_tags: [], from_address: 'news@acme.com', html: '<p>Old</p>', text: 'Old', template_id: null, ab_test_enabled: false } as unknown as Campaign;

describe('campaign draft', () => {
  it('starts from what is saved', () => {
    expect(draftFrom(campaign)).toMatchObject({ includeTags: 'a, b', mailbox: 'news', domain: 'acme.com', mode: 'html', share: 20 });
    expect(draftFrom({ ...campaign, html: null })).toMatchObject({ mode: 'editor', designed: null });
    expect(draftFrom({ ...campaign, design_json: { editor: 'mailvoidr' } })).toMatchObject({ mode: 'editor', designed: { html: '<p>Old</p>' }, html: '' });
    expect(draftFrom({ ...campaign, design_json: { body: {} } })).toMatchObject({ mode: 'html', designed: null });
  });

  it('sends from Mailvoidr when no address is saved', () => {
    expect(draftFrom({ ...campaign, from_address: null })).toMatchObject({ mailbox: '', domain: 'app.mailvoidr.com' });
  });

  it('takes the content from the chosen source only', () => {
    const draft = { ...draftFrom(campaign), templateId: 't1' };
    const template = { current_version: { id: 'v1', html_body: '<p>T</p>', text_body: '' } } as never;
    expect(contentPatch(draft, 'x@acme.com', template)).toMatchObject({ html: '<p>Old</p>', template_id: null, template_version_id: null, design_json: null });
    expect(contentPatch({ ...draft, mode: 'template' }, 'x@acme.com', template)).toMatchObject({ html: '<p>T</p>', text: '', template_id: 't1', template_version_id: 'v1' });
    expect(contentPatch({ ...draft, mode: 'editor', designed: { html: '<p>E</p>', design: {} as never } }, 'x@acme.com', undefined)).toMatchObject({ html: '<p>E</p>', text: null, design_json: {} });
    expect(emailMissing({ ...draft, mode: 'editor' })).toContain('Design the email');
    expect(emailMissing({ ...draft, mode: 'html' })).toBeNull();
  });

  it('splits lists and whole addresses', () => {
    expect(splitList(' a, ,b ')).toEqual(['a', 'b']);
    expect(splitMailbox('hi@Acme.com', ['acme.com'])).toEqual({ mailbox: 'hi', domain: 'acme.com' });
    expect(splitMailbox('hi@other.com', ['acme.com'])).toEqual({ mailbox: 'hi@other.com' });
  });
});
