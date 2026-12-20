import { formatCount, largeSendReviewCopy, resolveRampCaps } from '@/lib/newsletter/format';
import type { Campaign, NewsletterSettings } from '@/types/newsletter';

/** The sending rules for one campaign: its own when the server gives them, otherwise the workspace's. */
export function campaignPolicy(campaign: Campaign, settings?: NewsletterSettings) {
  const trustTier = campaign.trust_tier ?? settings?.trust_tier ?? null;
  const own = campaign.ramp_caps_from_api;
  return {
    trustTier,
    caps: resolveRampCaps({
      trustTier,
      campaignCap: own ? campaign.campaign_cap : settings?.campaign_cap,
      dailyCap: own ? campaign.daily_cap : settings?.daily_cap,
      capsFromApi: own || settings?.ramp_caps_from_api === true,
    }),
    /** Large sends are checked by a person first. These decide which. */
    review: {
      trustTier,
      reviewReason: campaign.review_reason,
      firstThreshold: settings?.first_large_send_threshold,
      tierHoldThreshold: settings?.large_send_tier_threshold,
      tierHoldMax: settings?.large_send_tier_max,
      firstLargeSendCompleted: settings?.first_large_send_completed,
    },
    turnaround: campaign.review_turnaround || settings?.review_turnaround,
    bouncePausePercent: campaign.bounce_pause_percent ?? settings?.bounce_pause_percent,
    complaintWarnPercent: campaign.complaint_warn_percent ?? settings?.complaint_warn_percent,
    complaintPausePercent: campaign.complaint_pause_percent ?? settings?.complaint_pause_percent,
  };
}

export type CampaignPolicy = ReturnType<typeof campaignPolicy>;

export const reviewDetail = (campaign: Campaign, policy: CampaignPolicy) =>
  largeSendReviewCopy({ ...policy.review, eligible: campaign.eligible_count ?? campaign.total_recipients, requiresReview: true });

/** "1,000 per campaign, 2,500 a day". Null when the caps are not known. */
export function limitLine({ caps }: CampaignPolicy): string | null {
  if (!caps.known) return null;
  const parts = [
    caps.campaignCap != null && `${formatCount(caps.campaignCap)} per campaign`,
    caps.dailyCap != null && `${formatCount(caps.dailyCap)} a day`,
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : 'No limit';
}
