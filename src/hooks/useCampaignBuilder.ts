import { useEffect, useState } from 'react';
import { useCampaignFacts } from '@/hooks/useCampaignFacts';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { designPatch, draftFrom, type CampaignDraft, type DesignedEmail } from '@/lib/newsletter/draft';
import { toastError } from '@/lib/toast';
import type { Campaign } from '@/types/newsletter';

export const BUILDER_STEPS = ['Audience', 'Content', 'Subject test', 'Test send', 'Review'] as const;

/** The campaign being written: the step it is on, what is typed, and saving each step. */
export function useCampaignBuilder(campaign: Campaign) {
  const { update } = useCampaignMutations();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => draftFrom(campaign));
  const [saved, setSaved] = useState(campaign);
  const [designing, setDesigning] = useState(false);
  useEffect(() => setSaved(campaign), [campaign]);

  const goTo = (next: number) => {
    setStep(Math.min(Math.max(next, 0), BUILDER_STEPS.length - 1));
    window.scrollTo?.({ top: 0 });
  };

  /** Saves the email from the editor and closes it. The rest of the step is still being filled in. */
  const saveDesign = async (designed: DesignedEmail, previewText: string) => {
    const result = await update.mutateAsync({ id: campaign.id, payload: designPatch(designed, previewText) });
    setSaved(result.campaign);
    setDraft((current) => ({ ...current, mode: 'editor', previewText, designed: { ...designed, html: result.campaign.html ?? designed.html } }));
    setDesigning(false);
  };

  return {
    designing,
    openDesigner: () => setDesigning(true),
    closeDesigner: () => setDesigning(false),
    saveDesign,
    campaign: saved,
    step,
    goTo,
    next: () => goTo(step + 1),
    back: () => goTo(step - 1),
    draft,
    set: (patch: Partial<CampaignDraft>) => setDraft((current) => ({ ...current, ...patch })),
    facts: useCampaignFacts(draft, saved),
    saving: update.isPending,
    /** Saves this step and opens the next. */
    save: async (payload: Parameters<typeof update.mutateAsync>[0]['payload'], failed: string) => {
      try {
        const result = await update.mutateAsync({ id: campaign.id, payload });
        setSaved(result.campaign);
        goTo(step + 1);
      } catch (error) {
        toastError(error, failed);
      }
    },
  };
}

export type CampaignBuilderState = ReturnType<typeof useCampaignBuilder>;
