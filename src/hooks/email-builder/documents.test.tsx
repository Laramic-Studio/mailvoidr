import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createBlock } from '@/lib/email-builder/blocks';
import { emptyDocument } from '@/lib/email-builder/parse';
import type { TemplateDesign } from '@/types';
import { useEmailDocument } from './useEmailDocument';
import { useHtmlDocument } from './useHtmlDocument';

const design = (previewText: string) => ({ ...emptyDocument(), blocks: [createBlock('text')], previewText }) as unknown as TemplateDesign;

describe('useHtmlDocument', () => {
  it('keeps the writing after a save, and loads another version and back', () => {
    const { result, rerender } = renderHook(({ saved }) => useHtmlDocument(saved), { initialProps: { saved: '<p>one</p>' } });
    expect(result.current.unsaved).toBe(false);

    act(() => result.current.setCode('<p>two {{ first name }}</p>\n'));
    expect(result.current.unsaved).toBe(true);
    let html = '';
    act(() => { html = result.current.handOver(); });
    expect(html).toContain('{{first_name}}');
    rerender({ saved: html.trim() });
    expect(result.current).toMatchObject({ code: '<p>two {{ first name }}</p>\n', revision: 0, unsaved: false });

    rerender({ saved: '<p>one</p>' });
    expect(result.current).toMatchObject({ code: '<p>one</p>', revision: 1, unsaved: false });
    rerender({ saved: html.trim() });
    expect(result.current).toMatchObject({ code: html.trim(), revision: 2, unsaved: false });
  });

  it('starts unsaved when it begins with other work', () => {
    expect(renderHook(() => useHtmlDocument('', '<p>new</p>')).result.current).toMatchObject({ code: '<p>new</p>', unsaved: true });
  });
});

describe('useEmailDocument', () => {
  it('shows the saved email again after an older version was opened', () => {
    const { result, rerender } = renderHook(({ saved }) => useEmailDocument(saved), { initialProps: { saved: design('one') } });
    act(() => result.current.change((doc) => ({ ...doc, previewText: 'two' })));
    let two: TemplateDesign;
    act(() => { two = result.current.handOver() as unknown as TemplateDesign; });
    rerender({ saved: two });
    expect(result.current).toMatchObject({ unsaved: false, canUndo: true });

    rerender({ saved: design('one') });
    expect(result.current.doc.previewText).toBe('one');
    rerender({ saved: structuredClone(two) });
    expect(result.current.doc.previewText).toBe('two');
  });
});
