import { isBuilderDesign } from '@/lib/email-builder/design';
import { fillPlaceholders, toVariableKey } from '@/lib/templates/placeholders';
import type { TemplateDesign, TemplateVariable } from '@/types';

export type { TemplateDesign };

export const BLANK_TEMPLATE_HTML =
  '<div style="font-family: Arial, sans-serif; font-size: 16px; line-height: 1.5; color: #111827;"></div>';

export const DEFAULT_TEMPLATE_VARIABLES: TemplateVariable[] = [
  { key: 'name', label: 'Recipient name', default: 'there' },
];

export function cleanTemplateVariables(
  variables: TemplateVariable[] | null | undefined,
): TemplateVariable[] {
  return (variables ?? [])
    .map((variable) => ({
      key: toVariableKey(variable.key),
      label: variable.label?.trim() || null,
      default: variable.default?.trim() || null,
      required: variable.required,
    }))
    .filter((variable, index, all) => variable.key.length > 0 && all.findIndex((other) => other.key === variable.key) === index);
}

export function variablesToRecord(
  variables: TemplateVariable[] | null | undefined,
): Record<string, string> {
  const record: Record<string, string> = {};

  for (const variable of cleanTemplateVariables(variables)) {
    if (variable.default) record[variable.key] = variable.default;
  }

  return record;
}

export function renderTemplatePreview(
  subject: string,
  html: string | null,
  variables: Record<string, string>,
): { subject: string; html: string | null } {
  return {
    subject: fillPlaceholders(subject, variables),
    html: html ? fillPlaceholders(html, variables, { html: true }) : null,
  };
}

function normalizeHtml(html: string): string {
  return html.replace(/\s+/g, ' ').trim();
}

/** True when a version has an email that the editor cannot open. */
export function isHtmlOnlyVersion(version: { html_body?: string | null; design_json?: TemplateDesign | null } | null | undefined): boolean {
  const html = version?.html_body?.trim();
  return Boolean(html) && !isBuilderDesign(version.design_json) && normalizeHtml(html) !== normalizeHtml(BLANK_TEMPLATE_HTML);
}
