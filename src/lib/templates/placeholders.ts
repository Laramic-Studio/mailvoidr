import type { TemplateVariable } from '@/types';

/*
 * {{variables}} in subjects and emails. The server fills them when an email is sent
 * (`TemplateRenderService`); previews fill them here, by the same rules.
 */

/** The newsletter fills these itself, so they are not the template's own. */
const RESERVED = ['unsubscribe_url', 'physical_address'];

/** {{name}}, or {{{name}}} for a value that is HTML itself. */
const PLACEHOLDER = /\{\{(?:\{\s*(?<raw>[\w.-]+)\s*(?:\|(?<rawFallback>[^{}|]*))?\}|\s*(?<key>[\w.-]+)\s*(?:\|(?<fallback>[^{}|]*))?)\}\}/g;
const TAG = /<[^<>]*>/g;

const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');

/** "{{ First name }}" can only be filled as "First_name". */
export const toVariableKey = (typed: string) =>
  typed.replace(/[{}]/g, '').trim().replace(/\s+/g, '_').replace(/[^\w.-]/g, '').slice(0, 64);

/** Repairs what typing does to a variable: spaces in its name, or bold on half of it, which would stop it from being filled. */
export function tidyPlaceholders(content: string): string {
  return content.replace(/\{\{((?:<[^<>]*>|[^{}<>])*)\}\}/g, (typed, inside: string) => {
    const [name, ...fallback] = inside.replace(TAG, '').replace(/&nbsp;|\u00a0/g, ' ').split('|');
    const key = name.trim().replace(/\s+/g, '_');
    if (!/^[\w.-]+$/.test(key)) return typed;
    return `{{${key}${fallback.length ? `|${fallback.join(' ').trim()}` : ''}}}${(inside.match(TAG) ?? []).join('')}`;
  });
}

/** The listed variables, plus any that the content uses but nobody listed. */
export function withUsedVariables(variables: TemplateVariable[], content: string): TemplateVariable[] {
  const known = new Set([...RESERVED, ...variables.map((variable) => variable.key.trim())]);
  const used = new Set([...tidyPlaceholders(content).matchAll(PLACEHOLDER)].map(({ groups }) => groups.raw ?? groups.key));
  const missing = [...used].filter((key) => !known.has(key));
  return missing.length ? [...variables, ...missing.map((key) => ({ key }))] : variables;
}

/** Fills in example values. A variable with no value and no "|fallback" stays visible, so it gets noticed. */
export function fillPlaceholders(content: string, values: Record<string, string>, { html = false } = {}): string {
  return content.replace(PLACEHOLDER, (placeholder, raw?: string, rawFallback?: string, plain?: string, fallback?: string) => {
    const key = raw ?? plain;
    const value = Object.prototype.hasOwnProperty.call(values, key) ? values[key] : '';
    if (value.trim()) return html && !raw ? escapeHtml(value) : value;
    return (rawFallback ?? fallback)?.trim() || placeholder;
  });
}
