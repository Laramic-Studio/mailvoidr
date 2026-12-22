/** Dots in the chart tooltip. Amber and rose, not two roses, so bounced and failed are easy to tell apart. */
/** The same colours as chart lines, which need real colour values instead of classes. */
export const OUTCOME_LINES = {
  delivered: { light: 'hsl(var(--primary))' },
  bounced: { light: '#d97706', dark: '#f59e0b' },
  failed: { light: '#be123c', dark: '#e11d48' },
};

export const OUTCOME_COLORS = {
  delivered: 'bg-primary',
  bounced: 'bg-amber-600 dark:bg-amber-500',
  failed: 'bg-rose-700 dark:bg-rose-600',
};
