import { MarketingButton } from "@/components/marketing/MarketingButton";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
import { RevealText } from "./landing/RevealText";

type Action = { to: string; label: string };

/** The last section of an inner marketing page: a short line and the way in, centred. */
export function ClosingCta({
  title,
  testId,
  primary = { to: "/register", label: "Start sending free" },
  secondary = { to: "/pricing", label: "See all plans" },
  note = `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
}: {
  title: string;
  testId: string;
  primary?: Action;
  secondary?: Action;
  note?: string;
}) {
  return (
    <section data-testid={testId} className="px-5 pb-28 pt-12 md:px-10 md:pb-36 md:pt-16">
      <div className="mx-auto max-w-[1180px] text-center">
        <RevealText as="h2" className="mx-auto max-w-[18ch] text-balance text-[clamp(2rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.035em]" text={title} />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <MarketingButton to={primary.to} size="lg">{primary.label}</MarketingButton>
          <MarketingButton to={secondary.to} variant="secondary" size="lg">{secondary.label}</MarketingButton>
        </div>
        {note && <p className="mt-4 text-[13px] text-muted-foreground">{note}</p>}
      </div>
    </section>
  );
}
