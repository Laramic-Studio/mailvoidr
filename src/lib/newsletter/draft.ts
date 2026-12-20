import type { updateCampaign } from '@/lib/api/newsletter';
import { MAILVOIDR_FROM_DOMAIN } from '@/lib/newsletter/format';
import type { EmailTemplate, TemplateDesign } from '@/types';
import type { AbWinnerRule, Campaign } from '@/types/newsletter';

type CampaignPatch = Parameters<typeof updateCampaign>[1];
export type ContentMode = 'template' | 'editor' | 'html';

/** What the campaign builder is holding. Tags stay as typed until they are saved. */
export interface CampaignDraft {
  audienceId: string;
  includeTags: string;
  excludeTags: string;
  fromName: string;
  mailbox: string;
  domain: string;
  replyTo: string;
  subject: string;
  previewText: string;
  mode: ContentMode;
  templateId: string;
  html: string;
  text: string;
  testing: boolean;
  subjectB: string;
  share: number;
  winnerRule: AbWinnerRule;
  waitHours: number;
}

export function draftFrom(campaign: Campaign): CampaignDraft {
  const [mailbox = '', domain = ''] = campaign.from_address?.split('@') ?? [];
  return {
    audienceId: campaign.audience_id ?? '',
    includeTags: campaign.include_tags.join(', '),
    excludeTags: campaign.exclude_tags.join(', '),
    fromName: campaign.from_name ?? '',
    mailbox,
    domain: domain || MAILVOIDR_FROM_DOMAIN,
    replyTo: campaign.reply_to ?? '',
    subject: campaign.subject ?? '',
    previewText: campaign.preview_text ?? '',
    mode: campaign.template_id ? 'template' : 'html',
    templateId: campaign.template_id ?? '',
    html: campaign.html ?? '',
    text: campaign.text ?? '',
    testing: campaign.ab_test_enabled,
    subjectB: campaign.subject_b ?? '',
    share: campaign.ab_test_share ?? 20,
    winnerRule: campaign.ab_winner_rule ?? 'click_rate',
    waitHours: campaign.ab_wait_hours ?? 4,
  };
}

export const splitList = (value: string): string[] => value.split(',').map((item) => item.trim()).filter(Boolean);

export const audiencePatch = (draft: CampaignDraft): CampaignPatch => ({
  audience_id: draft.audienceId,
  include_tags: splitList(draft.includeTags),
  exclude_tags: splitList(draft.excludeTags),
});

export function contentPatch(
  draft: CampaignDraft,
  fromAddress: string,
  template: EmailTemplate | undefined,
  designed: { html: string; design: TemplateDesign } | null,
): CampaignPatch {
  const version = draft.mode === 'template' ? template?.current_version : null;
  return {
    from_name: draft.fromName.trim(),
    from_address: fromAddress,
    reply_to: draft.replyTo.trim() || null,
    subject: draft.subject.trim(),
    preview_text: draft.previewText.trim() || null,
    html: draft.mode === 'template' ? version?.html_body ?? '' : designed?.html ?? draft.html,
    text: version?.text_body || draft.text,
    design_json: designed?.design ?? null,
    template_id: draft.mode === 'template' ? draft.templateId : null,
    template_version_id: version?.id ?? null,
  };
}

export const subjectTestPatch = (draft: CampaignDraft): CampaignPatch => ({
  ab_test_enabled: draft.testing,
  subject: draft.subject.trim(),
  subject_b: draft.testing ? draft.subjectB.trim() : null,
  ab_test_share: draft.share,
  ab_winner_rule: draft.winnerRule,
  ab_wait_hours: draft.waitHours,
});

/** Typing a whole address picks its domain too, when that domain may be used. */
export function splitMailbox(value: string, allowedDomains: string[]): Pick<CampaignDraft, 'mailbox'> & Partial<Pick<CampaignDraft, 'domain'>> {
  const at = value.lastIndexOf('@');
  const typed = value.slice(at + 1).trim().toLowerCase();
  const domain = at > 0 ? allowedDomains.find((item) => item.toLowerCase() === typed) : undefined;
  return domain ? { mailbox: value.slice(0, at).trim(), domain } : { mailbox: value };
}
