import type { updateCampaign } from '@/lib/api/newsletter';
import { isBuilderDesign } from '@/lib/email-builder/design';
import { keptBlocksOf } from '@/lib/email-builder/kept-blocks';
import { MAILVOIDR_FROM_DOMAIN } from '@/lib/newsletter/format';
import type { EmailTemplate, TemplateDesign } from '@/types';
import type { AbWinnerRule, Campaign } from '@/types/newsletter';

type CampaignPatch = Parameters<typeof updateCampaign>[1];
export type ContentMode = 'template' | 'editor' | 'html';

export interface DesignedEmail {
  html: string;
  design: TemplateDesign;
}

/** What the editor hands over. When `design` is not made of blocks, the email was written as HTML. */
export interface MadeEmail {
  html: string;
  design: TemplateDesign | null;
}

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
  /** The email from the editor. `html` and `text` are what someone wrote themselves. */
  designed: DesignedEmail | null;
  html: string;
  /** The blocks `html` was made from, to go back to. */
  keptDesign: TemplateDesign | null;
  text: string;
  testing: boolean;
  subjectB: string;
  share: number;
  winnerRule: AbWinnerRule;
  waitHours: number;
}

/** What was used last. A new campaign opens on the editor. */
function startingMode(campaign: Campaign, designed: DesignedEmail | null): ContentMode {
  if (campaign.template_id) return 'template';
  return designed || !campaign.html ? 'editor' : 'html';
}

export function draftFrom(campaign: Campaign): CampaignDraft {
  const [mailbox = '', domain = ''] = campaign.from_address?.split('@') ?? [];
  const designed = isBuilderDesign(campaign.design_json) ? { html: campaign.html ?? '', design: campaign.design_json as TemplateDesign } : null;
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
    mode: startingMode(campaign, designed),
    templateId: campaign.template_id ?? '',
    designed,
    html: designed ? '' : campaign.html ?? '',
    keptDesign: keptBlocksOf(campaign.design_json) ? (campaign.design_json as TemplateDesign) : null,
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
): CampaignPatch {
  const version = draft.mode === 'template' ? template?.current_version : null;
  const designed = draft.mode === 'editor' ? draft.designed : null;
  return {
    from_name: draft.fromName.trim(),
    from_address: fromAddress,
    reply_to: draft.replyTo.trim() || null,
    subject: draft.subject.trim(),
    preview_text: draft.previewText.trim() || null,
    html: draft.mode === 'template' ? version?.html_body ?? '' : writtenHtml(draft),
    text: draft.mode === 'html' ? draft.text : version?.text_body ?? null,
    design_json: designed?.design ?? (draft.mode === 'html' ? draft.keptDesign : null),
    template_id: draft.mode === 'template' ? draft.templateId : null,
    template_version_id: version?.id ?? null,
  };
}

/** The email itself, saved as soon as the editor closes. */
export const emailPatch = ({ html, design }: MadeEmail, previewText: string, text: string): CampaignPatch => ({
  html,
  text: isBuilderDesign(design) ? null : text,
  design_json: design,
  preview_text: previewText.trim() || null,
  template_id: null,
  template_version_id: null,
});

/** Puts the email from the editor in the draft, as blocks or as HTML. */
export const withEmail = (draft: CampaignDraft, { html, design }: MadeEmail): CampaignDraft =>
  isBuilderDesign(design) ? { ...draft, mode: 'editor', designed: { html, design } } : { ...draft, mode: 'html', html, keptDesign: design };

/** The email as it stands, unless it comes from a template. */
export const writtenHtml = (draft: CampaignDraft): string => (draft.mode === 'editor' ? draft.designed?.html ?? '' : draft.html);

export function emailMissing(draft: CampaignDraft): string | null {
  if (draft.mode === 'template') return draft.templateId ? null : 'Choose a template.';
  if (draft.mode === 'editor') return draft.designed ? null : 'Design the email first, or choose a template.';
  return draft.html.trim() ? null : 'Write the HTML first.';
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
