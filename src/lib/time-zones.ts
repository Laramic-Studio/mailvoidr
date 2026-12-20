const COMMON_ZONES = [
  'UTC', 'Africa/Lagos', 'Africa/Johannesburg', 'Africa/Nairobi', 'Africa/Cairo', 'Europe/London',
  'America/New_York', 'America/Los_Angeles', 'Asia/Dubai', 'Asia/Kolkata',
];

export const zoneLabel = (zone: string) => zone.replace(/_/g, ' ');

/** The saved zone, the one this browser is in, then the common ones. */
export const zoneOptions = (saved: string) =>
  [...new Set([saved, Intl.DateTimeFormat().resolvedOptions().timeZone, ...COMMON_ZONES])].map((zone) => ({ value: zone, label: zoneLabel(zone) }));
