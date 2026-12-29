import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { CompareHero } from "@/components/marketing/compare/CompareHero";
import { CompareLinks } from "@/components/marketing/compare/CompareLinks";
import { COMPARE_INDEX, COMPARISONS } from "@/content/marketing/compare";

export default function Compare() {
  return (
    <MarketingLayout immersive>
      <CompareHero title={COMPARE_INDEX.title} subtitle={COMPARE_INDEX.subtitle} />
      <CompareLinks items={COMPARISONS} />
      <ClosingCta testId="compare-cta" title="Try it for yourself." />
    </MarketingLayout>
  );
}
