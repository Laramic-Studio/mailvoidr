import type { VerifiedDomain } from '@/types';

/** A failed check can be fixed, so it reads as a warning. */
export const domainStatus = (domain: VerifiedDomain) => (domain.status === 'failed' ? 'warning' : domain.status);
