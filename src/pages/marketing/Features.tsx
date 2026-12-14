import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FeaturesHero } from "@/components/marketing/features/FeaturesHero";
import { FeatureChapters } from "@/components/marketing/features/FeatureChapters";
import { EventStream } from "@/components/marketing/features/EventStream";
import { SimpleCta } from "@/components/marketing/SimpleCta";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { FEATURES_CTA } from "@/content/marketing/features";

export default function Features() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <FeaturesHero />
      <FeatureChapters />
      <EventStream />
      <SimpleCta testId="features-cta" title={FEATURES_CTA.title} note={FEATURES_CTA.note} />
    </MarketingLayout>
  );
}
