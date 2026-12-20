import { describe, expect, it } from 'vitest';
import { domainMetrics, overviewMetrics, templateMetrics } from './analytics';
import type { AnalyticsSummary } from '@/types';

const summary = (over: Partial<AnalyticsSummary> = {}): AnalyticsSummary => ({
  total_sent: 200, delivered: 190, bounced: 10, opens: 50, clicks: 0, delivery_rate: 95, open_rate: 25, click_rate: null, bounce_rate: 5, complaint_rate: 0, ...over,
});
const domain = (name: string, sent: number, delivered: number, bounced: number) => ({
  domain: name, sent, delivered, bounced, delivered_rate: (delivered / sent) * 100, bounce_rate: (bounced / sent) * 100,
});

describe('analytics metrics', () => {
  it('shows the counts behind each rate', () => {
    expect(overviewMetrics(summary())[0]).toMatchObject({ value: '95%', note: '190 of 200 delivered' });
  });

  it('does not show 0% when nothing was sent', () => {
    expect(overviewMetrics(summary({ total_sent: 0, delivered: 0 })).map((m) => m.value)).toEqual(['—', '—', '—', '—']);
  });

  it('weighs the delivery rate by how much each domain sent', () => {
    const metrics = domainMetrics([domain('big.example', 900, 900, 0), domain('small.example', 100, 0, 100)]);
    expect(metrics[2].value).toBe('90%');
    expect(metrics[3]).toMatchObject({ value: '100%', note: 'small.example' });
  });

  it('names the template with the best open rate', () => {
    const rows = [
      { id: '1', name: 'Receipt', sent: 5, open_rate: null, click_rate: null },
      { id: '2', name: 'Welcome', sent: 5, open_rate: 40, click_rate: null },
    ];
    expect(templateMetrics(rows)[2]).toMatchObject({ value: '40%', note: 'Welcome' });
    expect(templateMetrics(rows)[3]).toMatchObject({ value: '—', note: 'No clicks yet' });
  });
});
