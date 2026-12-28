import { useDomains } from '@/hooks/useDomains';
import { useAudiences, useNewsletterSettings } from '@/hooks/useNewsletter';
import { writtenHtml, type CampaignDraft } from '@/lib/newsletter/draft';
import {
  abTestBlockers, campaignNeedsPhysicalAddress, composeCampaignFromAddress, contentHasPhysicalAddress, contentHasUnsubscribe,
  hasPhysicalAddress, inReviewMessage, largeSendReviewCopy, MAILVOIDR_FROM_DOMAIN, perVariantCount, reviewSendFloor, sendRequiresReview, suppressedCount,
} from '@/lib/newsletter/format';
import { campaignPolicy } from '@/lib/newsletter/policy';
import type { Campaign } from '@/types/newsletter';

/** Everything the builder can work out from the draft, the saved campaign and the workspace's rules. */
export function useCampaignFacts(draft: CampaignDraft, saved: Campaign) {
  const audiences = useAudiences();
  const domains = useDomains();
  const settings = useNewsletterSettings().data;

  const audienceRows = audiences.data?.data ?? [];
  const audience = audienceRows.find((item) => item.id === draft.audienceId) ?? null;
  // The server counts with tags applied, but only for the audience it has saved.
  const counted = saved.audience_id === draft.audienceId ? saved : null;
  const eligible = counted?.eligible_count ?? audience?.subscribed_count ?? null;
  const recipients = counted?.total_recipients ?? eligible;

  const domainRows = (domains.data?.data ?? []).filter((item) => item.domain.toLowerCase() !== MAILVOIDR_FROM_DOMAIN);
  const verified = domainRows.filter((item) => item.status === 'verified').map((item) => item.domain);
  const allowedDomains = [MAILVOIDR_FROM_DOMAIN, ...verified];

  const policy = campaignPolicy(saved, settings);
  const review = { ...policy.review, eligible, requiresReview: saved.requires_review };
  const needsReview = sendRequiresReview(review);
  const blockers = abTestBlockers(eligible ?? 0, draft.share);
  const hasAddress = hasPhysicalAddress(settings?.physical_address);
  const needsAddress = campaignNeedsPhysicalAddress(saved.us_targeted, audience?.us_targeted);

  return {
    audiences, audienceRows, audience, eligible, recipients,
    pending: counted?.pending_excluded ?? audience?.pending_count ?? null,
    suppressed: counted?.suppressed_excluded ?? (audience ? suppressedCount(audience) : null),
    domainRows, allowedDomains, hasVerifiedDomain: verified.length > 0,
    fromAddress: composeCampaignFromAddress(draft.mailbox, draft.domain, allowedDomains),
    policy,
    needsReview,
    reviewNote: needsReview ? inReviewMessage(policy.turnaround, largeSendReviewCopy(review)) : null,
    duration: reviewSendFloor({
      totalRecipients: recipients,
      globalPerMinute: settings?.queue_global_per_minute,
      workspacePerMinute: settings?.queue_workspace_per_minute,
      sendsPerMinute: saved.sends_per_minute ?? settings?.sends_per_minute,
    }),
    blockers,
    canTest: blockers.length === 0,
    perSide: perVariantCount(eligible ?? 0, draft.share),
    footer: {
      hasUnsubscribe: saved.has_unsubscribe_link === true || contentHasUnsubscribe(writtenHtml(draft), draft.text),
      addressInEmail: saved.has_physical_address === true || contentHasPhysicalAddress(writtenHtml(draft), draft.text, settings?.physical_address),
      hasAddress,
      needsAddress,
    },
    addressMissing: needsAddress && !hasAddress,
  };
}
