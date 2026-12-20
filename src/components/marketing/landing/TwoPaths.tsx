import { MarketingButton } from "@/components/marketing/MarketingButton";
import { HOME_PATHS } from "@/content/marketing/home-paths";
import { AppEmailsPreview } from "./paths/AppEmailsPreview";
import { NewsletterPreview } from "./paths/NewsletterPreview";
import { PathCard } from "./paths/PathCard";
import { Reveal } from "./RevealText";
import { SectionHeading } from "./SectionHeading";

/** Right after the hero: newsletters for anyone, app emails for developers. */
export function TwoPaths() {
  const { title, subtitle, newsletter, app } = HOME_PATHS;
  return (
    <section id="paths" data-testid="landing-paths" className="scroll-mt-10 px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title={title} centered>{subtitle}</SectionHeading>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 md:mt-16 lg:grid-cols-2 lg:gap-5">
          <Reveal>
            <PathCard {...newsletter} action={<MarketingButton to="/register">{newsletter.cta}</MarketingButton>}>
              <NewsletterPreview />
            </PathCard>
          </Reveal>
          <Reveal delay={0.08}>
            <PathCard {...app} action={<MarketingButton to="/docs" variant="secondary">{app.cta}</MarketingButton>}>
              <AppEmailsPreview />
            </PathCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
