import { MetricGrid } from '@/components/campaigns/MetricGrid';
import { formatComplaint, formatCount, formatRate } from '@/lib/newsletter/format';
import type { CampaignReport } from '@/types/newsletter';

export function ReportMetrics({ report }: { report: CampaignReport }) {
  const split = report.bounced_hard_count != null || report.bounced_soft_count != null;
  const complaints = formatComplaint(report.complaint_rate, report.complaints_available);
  const known = complaints !== 'Not available yet';

  return (
    <MetricGrid
      metrics={[
        { label: 'Click rate', value: formatRate(report.click_rate) },
        { label: 'Open rate', value: formatRate(report.open_rate), note: 'A rough guide. Apple Mail opens every email by itself.' },
        { label: 'Delivered', value: formatCount(report.delivered_count) },
        { label: 'Bounced', value: formatCount(report.bounced_count), note: split ? `${formatCount(report.bounced_hard_count)} permanent, ${formatCount(report.bounced_soft_count)} temporary` : '' },
        { label: 'Unsubscribed', value: formatCount(report.unsubscribed_count) },
        { label: 'Marked as spam', value: known ? complaints : '—', note: known ? '' : complaints },
      ]}
    />
  );
}
