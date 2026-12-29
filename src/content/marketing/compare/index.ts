import { BREVO } from './brevo';
import { MAILGUN } from './mailgun';
import { MAILTRAP } from './mailtrap';
import { RESEND } from './resend';
import { SENDGRID } from './sendgrid';
import type { Comparison } from './types';

export type { Comparison } from './types';
export { COMPARE_CHECKED_ON } from './shared';

/**
 * Comparison pages. Facts about other companies come only from their own pages, listed in
 * `sources`. After re-checking them, update COMPARE_CHECKED_ON in shared.ts.
 */
export const COMPARISONS: Comparison[] = [SENDGRID, BREVO, MAILGUN, RESEND, MAILTRAP];

export const COMPARE_INDEX = {
  title: 'How Mailvoidr compares',
  subtitle: 'Lower prices, a free plan with no daily limit, and newsletters and testing in every plan. See the numbers side by side.',
} as const;

export const comparisonPath = (slug: string) => `/compare/${slug}`;

export const findComparison = (slug: string | undefined) => COMPARISONS.find((item) => item.slug === slug);
