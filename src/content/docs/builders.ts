import type { DocsCallout, DocsEndpoint, DocsSection } from '@/content/docs/types';

export function links(
  id: string,
  title: string,
  linksList: { href: string; label: string }[],
  body?: string,
): DocsSection {
  return { id, title, kind: 'links', body, links: linksList };
}

export function prose(
  id: string,
  title: string,
  paragraphs: string[],
  callout?: DocsCallout,
): DocsSection {
  return { id, title, kind: 'prose', paragraphs, callout };
}

export function code(id: string, title: string, language: string, codeText: string, body?: string): DocsSection {
  return { id, title, kind: 'code', language, code: codeText, body };
}

export function table(
  id: string,
  title: string,
  columns: string[],
  rows: string[][],
  body?: string,
  rowLinks?: string[],
): DocsSection {
  return { id, title, kind: 'table', columns, rows, body, rowLinks };
}

export function endpoints(id: string, title: string, list: DocsEndpoint[], body?: string): DocsSection {
  return { id, title, kind: 'endpoints', endpoints: list, body };
}
