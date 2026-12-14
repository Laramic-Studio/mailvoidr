import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FlowHero } from "@/components/marketing/landing/FlowHero";
import { FailureCases } from "@/components/marketing/landing/FailureCases";
import { SandboxShowcase } from "@/components/marketing/landing/SandboxShowcase";
import { FeatureRail } from "@/components/marketing/landing/FeatureRail";
import { FreeTier } from "@/components/marketing/landing/FreeTier";
import { CodeShowcase } from "@/components/marketing/landing/CodeShowcase";
import { PulseCta } from "@/components/marketing/landing/PulseCta";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";

export default function Home() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <FlowHero />
      <FailureCases />
      <SandboxShowcase />
      <FeatureRail />
      <FreeTier />
      <CodeShowcase />
      <PulseCta />
    </MarketingLayout>
  );
}
