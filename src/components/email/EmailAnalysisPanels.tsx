import { StatusDot } from '@/components/email/StatusDot';
import { EmptyState } from '@/components/EmptyState';
import type { EmailAnalysis } from '@/types';

type Props = { analysis?: EmailAnalysis | null };

const SPAM_VERDICT = {
  pass: 'Looks fine to spam filters',
  warning: 'Some spam filters may flag this',
  fail: 'Likely to land in spam',
};

/** Why there is no result yet, or nothing when there is one. */
function NoResult({ analysis }: Props) {
  if (analysis?.status === 'pending') return <EmptyState art="activity" size="compact" title="Still checking" description="Refresh in a moment." />;
  return <EmptyState art="activity" size="compact" title="Not checked" description={analysis ? 'This check failed. Send the email again to retry.' : 'Emails are checked when they arrive over SMTP.'} />;
}

export function SpamPanel({ analysis }: Props) {
  if (analysis?.status !== 'completed') return <NoResult analysis={analysis} />;
  const rules = analysis.spam_rules ?? [];

  return (
    <div className="p-2">
      <p className="text-4xl font-medium tabular-nums tracking-tight">{analysis.spam_score ?? '—'}</p>
      <p className="mt-2 text-[13.5px]">
        {analysis.spam_rating && SPAM_VERDICT[analysis.spam_rating]}. <span className="text-muted-foreground">Lower is better; 5 or more is spam.</span>
      </p>
      <ul className="mt-5 divide-y divide-foreground/[0.06] border-t border-foreground/[0.06]">
        {rules.map((rule) => (
          <li key={rule.id} className="flex items-start gap-3 py-3 text-[13.5px]">
            <StatusDot status={rule.status} />
            <div className="min-w-0 flex-1">
              <p>{rule.description}</p>
              <p className="mt-0.5 font-code text-[12px] text-muted-foreground [overflow-wrap:anywhere]">{rule.id}</p>
            </div>
            <span className="shrink-0 tabular-nums text-muted-foreground">{rule.points > 0 ? `+${rule.points}` : rule.points}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HtmlCheckPanel({ analysis }: Props) {
  if (analysis?.status !== 'completed') return <NoResult analysis={analysis} />;
  const issues = analysis.html_issues ?? [];

  return (
    <div className="p-2">
      <p className="text-4xl font-medium tabular-nums tracking-tight">{analysis.html_support_score ?? '—'}%</p>
      <p className="mt-2 text-[13.5px] text-muted-foreground">An estimate of how well this email displays across email apps.</p>
      <ul className="mt-5 grid gap-x-8 border-t border-foreground/[0.06] pt-2 sm:grid-cols-2">
        {(analysis.html_checks ?? []).map((check) => (
          <li key={`${check.client}-${check.platform}`} className="flex items-center gap-3 py-2 text-[13.5px]">
            <StatusDot status={check.status} />
            <span className="min-w-0 flex-1 truncate">{check.client}</span>
            <span className="tabular-nums text-muted-foreground">{check.support_score}%</span>
          </li>
        ))}
      </ul>
      {issues.length > 0 && (
        <>
          <h3 className="mt-6 text-[15px] font-medium tracking-tight">What to fix</h3>
          <ul className="mt-2 divide-y divide-foreground/[0.06]">
            {issues.map((issue, index) => (
              <li key={`${issue.client}-${index}`} className="flex items-start gap-3 py-3 text-[13.5px]">
                <StatusDot status={issue.status} />
                <div className="min-w-0">
                  <p>{issue.message}</p>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">{issue.client}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
