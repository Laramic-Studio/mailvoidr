import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FlowHero } from "@/components/marketing/landing/FlowHero";
import { FailureCases } from "@/components/marketing/landing/FailureCases";
import { AgentShowcase } from "@/components/marketing/landing/AgentShowcase";
import { FeatureRail } from "@/components/marketing/landing/FeatureRail";
import { CodeShowcase } from "@/components/marketing/landing/CodeShowcase";
import { PulseCta } from "@/components/marketing/landing/PulseCta";
import { TwoPaths } from "@/components/marketing/landing/TwoPaths";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";

export default function Home() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <FlowHero />
      <TwoPaths />
      <FeatureRail />
      <AgentShowcase />
      <FailureCases />
      <CodeShowcase />
      <PulseCta />
    </MarketingLayout>
  );
}
