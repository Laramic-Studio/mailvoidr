import { MarketingButton } from "@/components/marketing/MarketingButton";
import { RevealText } from "@/components/marketing/landing/RevealText";

/** Flat closing section for inner marketing pages: title on the left, buttons on the right. */
export function SimpleCta({
  title,
  note,
  testId,
  primary = { to: "/register", label: "Start sending free" },
  secondary = { to: "/docs", label: "Read the docs" },
}: {
  title: string;
  note?: string;
  testId: string;
  primary?: { to: string; label: string };
  secondary?: { to: string; label: string };
}) {
  return (
    <section data-testid={testId} className="relative border-t border-[#1f1f1f] px-5 py-24 text-white md:px-10 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <RevealText
          as="h2"
          className="max-w-[14ch] font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
          text={title}
        />
        <div className="lg:justify-self-end">
          <div className="flex flex-wrap gap-3">
            <MarketingButton to={primary.to}>{primary.label}</MarketingButton>
            <MarketingButton to={secondary.to} variant="secondary">
              {secondary.label}
            </MarketingButton>
          </div>
          {note ? <p className="mt-4 text-[13px] text-white/40">{note}</p> : null}
        </div>
      </div>
    </section>
  );
}
