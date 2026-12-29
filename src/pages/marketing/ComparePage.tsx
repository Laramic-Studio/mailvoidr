import { Navigate, useParams } from "react-router-dom";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { CompareFaq } from "@/components/marketing/compare/CompareFaq";
import { CompareHero } from "@/components/marketing/compare/CompareHero";
import { CompareLinks } from "@/components/marketing/compare/CompareLinks";
import { CompareStrengths } from "@/components/marketing/compare/CompareStrengths";
import { CompareTable } from "@/components/marketing/compare/CompareTable";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { COMPARISONS, findComparison } from "@/content/marketing/compare";

export default function ComparePage() {
  useScrollTriggerRefresh();
  const { slug } = useParams();
  const comparison = findComparison(slug);
  if (!comparison) return <Navigate to="/compare" replace />;

  return (
    // Keyed so moving between comparisons replays the headline.
    <MarketingLayout immersive key={comparison.slug}>
      <CompareHero title={`Mailvoidr vs ${comparison.name}`} subtitle={comparison.hero}>
        <MarketingButton to="/register" size="lg">Start sending free</MarketingButton>
        <MarketingButton to="/pricing" variant="secondary" size="lg">See pricing</MarketingButton>
      </CompareHero>
      <CompareTable comparison={comparison} />
      <CompareStrengths comparison={comparison} />
      <CompareFaq comparison={comparison} />
      <CompareLinks title="Other comparisons" items={COMPARISONS.filter((item) => item.slug !== comparison.slug)} />
      <ClosingCta testId="compare-cta" title="Try it for yourself." />
    </MarketingLayout>
  );
}
