import { Panel } from '@/components/avara/Panel';
import { deliverabilityPolicyCopy, formatCount, queueCaps, resolveRampCaps } from '@/lib/newsletter/format';
import type { NewsletterSettings } from '@/types/newsletter';

const cap = (value: number | null | undefined) => (value == null ? 'No limit' : formatCount(value));

/** How much this workspace may send in campaigns, and what pauses one. Read only. */
export function SendingLimitsPanel({ settings }: { settings: NewsletterSettings }) {
  const caps = resolveRampCaps({
    trustTier: settings.trust_tier,
    campaignCap: settings.campaign_cap,
    dailyCap: settings.daily_cap,
    capsFromApi: settings.ramp_caps_from_api,
  });
  const speed = queueCaps({
    globalPerMinute: settings.queue_global_per_minute,
    workspacePerMinute: settings.queue_workspace_per_minute ?? settings.sends_per_minute,
  });
  const policy = deliverabilityPolicyCopy({
    bouncePausePercent: settings.bounce_pause_percent,
    complaintWarnPercent: settings.complaint_warn_percent,
    complaintPausePercent: settings.complaint_pause_percent,
  });
  const limits = [
    ...(caps.known ? [['Emails per campaign', cap(caps.campaignCap)], ['Campaign emails per day', cap(caps.dailyCap)]] : []),
    ['Emails per minute', `Up to ${formatCount(Math.min(speed.workspacePerMinute, speed.globalPerMinute))}`],
  ];
  const tiers = settings.ramp_tiers ?? [];

  return (
    <Panel title="Campaign limits" description={settings.trust_tier ? `Your workspace is on level ${settings.trust_tier}` : undefined}>
      <dl className="divide-y divide-foreground/[0.06] px-6 text-[13.5px]">
        {limits.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {tiers.length > 0 && (
        <table className="mx-6 mt-3 text-left text-[13px] tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              {['Level', 'Per campaign', 'Per day'].map((head) => (
                <th key={head} scope="col" className="py-1.5 font-normal last:text-right">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tiers.map((tier) => (
              <tr key={tier.tier} className={tier.tier === settings.trust_tier ? 'font-medium' : 'text-muted-foreground'}>
                <td className="py-1.5">{tier.tier}{tier.tier === settings.trust_tier && ' (you)'}</td>
                <td className="py-1.5">{cap(tier.campaign_cap)}</td>
                <td className="py-1.5 text-right">{cap(tier.daily_cap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="px-6 pb-6 pt-4 text-[13px] leading-relaxed text-muted-foreground">{policy.join(' ')}</p>
    </Panel>
  );
}
