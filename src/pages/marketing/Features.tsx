import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FeaturesHero } from "@/components/marketing/features/FeaturesHero";
import { FeatureGroupSection } from "@/components/marketing/features/FeatureGroupSection";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { AppEmailArt } from "@/components/marketing/features/art/AppEmailArt";
import { DomainCardArt } from "@/components/marketing/features/art/DomainCardArt";
import { NewsletterArt } from "@/components/marketing/features/art/NewsletterArt";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { FEATURE_GROUPS, FEATURES_CTA } from "@/content/marketing/features";

/** The picture beside each group, in FEATURE_GROUPS order. */
const ART = [NewsletterArt, AppEmailArt, DomainCardArt];

export default function Features() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <FeaturesHero />
      {FEATURE_GROUPS.map((group, i) => (
        <FeatureGroupSection key={group.id} group={group} Art={ART[i]} />
      ))}
      <ClosingCta testId="features-cta" title={FEATURES_CTA.title} note={FEATURES_CTA.note} />
    </MarketingLayout>
  );
}
