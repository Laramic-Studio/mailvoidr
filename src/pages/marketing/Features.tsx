import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FeaturesHero } from "@/components/marketing/features/FeaturesHero";
import { FeatureChapters } from "@/components/marketing/features/FeatureChapters";
import { EventStream } from "@/components/marketing/features/EventStream";
import { FinalCta } from "@/components/marketing/landing/FinalCta";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { FEATURES_CTA } from "@/content/marketing/features";

export default function Features() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <FeaturesHero />
      <FeatureChapters />
      <EventStream />
      <FinalCta title={FEATURES_CTA.title} body={FEATURES_CTA.body} testId="features-cta" />
    </MarketingLayout>
  );
}
