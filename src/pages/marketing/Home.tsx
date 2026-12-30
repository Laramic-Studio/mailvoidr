import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FramedHero } from "@/components/marketing/framed/FramedHero";
import { NotchHeader } from "@/components/marketing/framed/NotchHeader";
import { FailureCases } from "@/components/marketing/landing/FailureCases";
import { AgentShowcase } from "@/components/marketing/landing/AgentShowcase";
import { CustomerReviews } from "@/components/marketing/landing/CustomerReviews";
import { FeatureRail } from "@/components/marketing/landing/FeatureRail";
import { CodeShowcase } from "@/components/marketing/landing/CodeShowcase";
import { PulseCta } from "@/components/marketing/landing/PulseCta";
import { TwoPaths } from "@/components/marketing/landing/TwoPaths";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";

export default function Home() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive header={<NotchHeader />}>
      <FramedHero />
      <TwoPaths />
      <FeatureRail />
      <AgentShowcase />
      <FailureCases />
      <CodeShowcase />
      <CustomerReviews />
      <PulseCta />
    </MarketingLayout>
  );
}
