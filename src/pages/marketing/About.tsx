import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { AboutFocus } from "@/components/marketing/about/AboutFocus";
import { AboutHero } from "@/components/marketing/about/AboutHero";
import { AboutStory } from "@/components/marketing/about/AboutStory";
import { AboutToday } from "@/components/marketing/about/AboutToday";
import { SimpleCta } from "@/components/marketing/SimpleCta";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { ABOUT_CTA } from "@/content/marketing/about";

export default function About() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      <AboutHero />
      <AboutStory />
      <AboutToday />
      <AboutFocus />
      <SimpleCta testId="about-cta" title={ABOUT_CTA.title} note={ABOUT_CTA.note} secondary={{ to: "/contact", label: "Contact us" }} />
    </MarketingLayout>
  );
}
