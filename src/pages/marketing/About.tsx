import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { AboutHero } from "@/components/marketing/about/AboutHero";
import { AboutStatement } from "@/components/marketing/about/AboutStatement";
import { AboutStory } from "@/components/marketing/about/AboutStory";
import { AboutValues } from "@/components/marketing/about/AboutValues";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { ABOUT_CTA } from "@/content/marketing/about";

export default function About() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <AboutHero />
      <AboutStatement />
      <AboutStory />
      <AboutValues />
      <ClosingCta testId="about-cta" title={ABOUT_CTA.title} />
    </MarketingLayout>
  );
}
