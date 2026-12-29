import { describe, expect, it } from 'vitest';
import { createBlock } from '@/lib/email-builder/blocks';
import { keepBlocks } from '@/lib/email-builder/kept-blocks';
import { emptyDocument } from '@/lib/email-builder/parse';
import type { Campaign } from '@/types/newsletter';
import { contentPatch, draftFrom, emailMissing, emailPatch, withEmail, splitList, splitMailbox } from './draft';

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

describe('an email from the editor', () => {
  const design = { editor: 'mailvoidr' } as never;

  it('is kept as blocks or as HTML, and saved that way', () => {
    const draft = draftFrom({ ...campaign, html: null });
    expect(withEmail(draft, { html: '<p>B</p>', design })).toMatchObject({ mode: 'editor', designed: { html: '<p>B</p>' } });
    expect(withEmail(draft, { html: '<p>H</p>', design: null })).toMatchObject({ mode: 'html', html: '<p>H</p>' });
    expect(emailPatch({ html: '<p>B</p>', design }, ' Peek ', 'Plain')).toMatchObject({ text: null, design_json: design, preview_text: 'Peek' });
    expect(emailPatch({ html: '<p>H</p>', design: null }, '', 'Plain')).toMatchObject({ text: 'Plain', design_json: null, preview_text: null });
  });

  it('stays HTML when it has blocks to go back to, and keeps them', () => {
    const kept = keepBlocks({ ...emptyDocument(), blocks: [createBlock('divider')] });
    const draft = draftFrom({ ...campaign, design_json: kept });
    expect(draft).toMatchObject({ mode: 'html', html: '<p>Old</p>', designed: null, keptDesign: kept });
    expect(contentPatch(draft, 'x@acme.com', undefined)).toMatchObject({ design_json: kept });
    expect(withEmail(draft, { html: '<p>H</p>', design: kept })).toMatchObject({ mode: 'html', keptDesign: kept });
    expect(emailPatch({ html: '<p>H</p>', design: kept }, '', 'Plain')).toMatchObject({ text: 'Plain', design_json: kept });
  });
});
