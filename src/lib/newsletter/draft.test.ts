import { describe, expect, it } from 'vitest';
import type { Campaign } from '@/types/newsletter';
import { contentPatch, draftFrom, splitList, splitMailbox } from './draft';

const campaign = { include_tags: ['a', 'b'], exclude_tags: [], from_address: 'news@acme.com', html: '<p>Old</p>', text: 'Old', template_id: null, ab_test_enabled: false } as unknown as Campaign;

describe('campaign draft', () => {
  it('starts from what is saved', () => {
    expect(draftFrom(campaign)).toMatchObject({ includeTags: 'a, b', mailbox: 'news', domain: 'acme.com', mode: 'html', share: 20 });
  });

  it('sends from Mailvoidr when no address is saved', () => {
    expect(draftFrom({ ...campaign, from_address: null })).toMatchObject({ mailbox: '', domain: 'app.mailvoidr.com' });
  });

  it('takes the content from the chosen source only', () => {
    const draft = { ...draftFrom(campaign), templateId: 't1' };
    const template = { current_version: { id: 'v1', html_body: '<p>T</p>', text_body: '' } } as never;
    expect(contentPatch(draft, 'x@acme.com', template, null)).toMatchObject({ html: '<p>Old</p>', template_id: null, template_version_id: null, design_json: null });
    expect(contentPatch({ ...draft, mode: 'template' }, 'x@acme.com', template, null)).toMatchObject({ html: '<p>T</p>', text: 'Old', template_id: 't1', template_version_id: 'v1' });
    expect(contentPatch({ ...draft, mode: 'editor' }, 'x@acme.com', undefined, { html: '<p>E</p>', design: {} as never })).toMatchObject({ html: '<p>E</p>', design_json: {} });
  });

  it('splits lists and whole addresses', () => {
    expect(splitList(' a, ,b ')).toEqual(['a', 'b']);
    expect(splitMailbox('hi@Acme.com', ['acme.com'])).toEqual({ mailbox: 'hi', domain: 'acme.com' });
    expect(splitMailbox('hi@other.com', ['acme.com'])).toEqual({ mailbox: 'hi@other.com' });
  });
});
