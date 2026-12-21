import type { IncidentStatus, ServiceHealth } from '@/types/status';

export const STATUS_HEADLINE: Record<ServiceHealth | 'unreachable', string> = {
  operational: 'Everything is working',
  degraded: 'Some things are slow or partly down',
  down: 'Some things are not working',
  unknown: 'Checking…',
  unreachable: "We can't reach Mailvoidr",
};

export const STATUS_SUBTITLE = {
  normal: 'We check every part of Mailvoidr every minute. This page updates on its own.',
  unreachable: 'This page could not get an answer from us. If it keeps happening, email us and we will look into it.',
};

export const HEALTH_LABEL: Record<ServiceHealth, string> = {
  operational: 'Working',
  degraded: 'Slow or partly down',
  down: 'Not working',
  unknown: 'No data yet',
};

export const INCIDENT_STATUS_LABEL: Record<IncidentStatus, string> = {
  investigating: 'Investigating',
  identified: 'Cause found',
  monitoring: 'Fixed, watching',
  resolved: 'Resolved',
};

export const STATUS_INCIDENTS = {
  activeTitle: 'Happening now',
  pastTitle: 'Past problems',
  empty: 'No problems in the last 90 days.',
};
