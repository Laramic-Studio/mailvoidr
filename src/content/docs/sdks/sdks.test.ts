import { describe, expect, it } from 'vitest';
import type { DocsPage } from '@/content/docs/types';
import { getSdkPage, isSdkPage, SDK_GUIDES } from '.';

const ids = (page: DocsPage) => page.sections.map((section) => section.id);
const callout = (page: DocsPage) => page.sections.flatMap((s) => (s.kind === 'prose' && s.callout ? [s.callout.title] : []));
const statuses = (page: DocsPage) => page.sections.flatMap((s) => (s.kind === 'table' ? s.rows.map((row) => row[2]) : []));

describe('SDK pages', () => {
  it('drops the note and the GitHub install once an SDK is switched on', () => {
    const on = getSdkPage('sdk-node', { 'sdk-node': true });
    expect(callout(on)).toEqual([]);
    expect(ids(on)).not.toContain('install-github');

    const off = getSdkPage('sdk-node', { 'sdk-node': false });
    expect(callout(off)).toEqual(['Not on npm yet']);
    expect(ids(off)).toContain('install-github');
  });

  it('still says so when an SDK without its own note is switched off', () => {
    expect(callout(getSdkPage('sdk-go', { 'sdk-go': false }))).toEqual(['Not available yet']);
  });

  it('claims nothing while loading and uses the code defaults without an answer', () => {
    expect(statuses(getSdkPage('sdks', 'loading')).every((status) => status === '')).toBe(true);
    expect(callout(getSdkPage('sdk-node', undefined))).toEqual(['Not on npm yet']);
    expect(callout(getSdkPage('sdk-laravel', undefined))).toEqual([]);
  });

  it('shows batch sending for every SDK', () => {
    for (const sdk of SDK_GUIDES) {
      expect(ids(getSdkPage(sdk.slug, {}))).toContain('batch');
      expect(sdk.methods.some(([method]) => /send_?batch/i.test(method))).toBe(true);
    }
  });

  it('shows every SDK as ready when all are on', () => {
    const all = Object.fromEntries(SDK_GUIDES.map((sdk) => [sdk.slug, true]));
    expect(new Set(statuses(getSdkPage('sdks', all)))).toEqual(new Set(['Ready to install']));
    expect(isSdkPage('sdk-node') && !isSdkPage('smtp')).toBe(true);
  });
});
