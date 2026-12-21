import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { BlogGrid } from "@/components/marketing/blog/BlogGrid";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { RevealText } from "@/components/marketing/landing/RevealText";

export default function Blog() {
  return (
    <MarketingLayout immersive>
      <section data-testid="blog-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
        <div className="mx-auto max-w-[900px] text-center">
          <RevealText as="h1" onMount className="text-balance text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[1.04] tracking-[-0.04em]" text="Guides and news" />
          <p className="mx-auto mt-6 max-w-[34rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">
            Step-by-step help with newsletters, your domain, your team and sending from your app.
          </p>
        </div>
      </section>

      <section className="px-5 pb-20 md:px-10 md:pb-28">
        <div className="mx-auto max-w-[1180px]">
          <BlogGrid featured />
        </div>
      </section>

      <ClosingCta testId="blog-cta" title="Ready to try it yourself?" />
    </MarketingLayout>
  );
}
