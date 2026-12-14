import { usePlans } from "@/hooks/usePlans";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { cn } from "@/lib/utils";
import { DOLLAR_BILLED_RATES, NAIRA_COMPARE } from "@/content/marketing/pricing";

const STARTER_VOLUME = 50_000;
const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-US")}`;

/** Starter in Naira (real price from the API) next to the same dollar plan billed month by month. */
export function NairaCompare() {
  const { data } = usePlans("NGN", STARTER_VOLUME);
  const price = data?.quote?.price;
  if (!price?.amount || !price.usd_amount || price.currency !== "NGN") return null;

  const ours = price.amount;
  const usd = price.usd_amount;
  const rate = ours / usd;
  const dollar = DOLLAR_BILLED_RATES.map((r) => usd * r);

  return (
    <section data-testid="pricing-naira" className="relative px-5 py-24 text-white md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="font-code text-[11px] uppercase tracking-[0.16em] text-primary/80">{NAIRA_COMPARE.eyebrow}</p>
            <RevealText
              as="h2"
              className="mt-4 max-w-[18ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
              text={NAIRA_COMPARE.title}
            />
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-white/50 lg:justify-self-end">{NAIRA_COMPARE.body}</p>
        </div>

        <Reveal className="mt-12 overflow-hidden rounded-[22px] bg-white/[0.02] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <div className="grid md:grid-cols-2">
            <div className="p-6 md:p-8">
              <p className="text-[14px] text-white/55">{`A $${usd} plan, billed in dollars`}</p>
              <p className="mt-5 font-sora text-[clamp(2.75rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.05em] text-white/45">{naira(dollar[0])}</p>
              <p className="mt-3 font-code text-[11px] text-white/40">
                at ₦{DOLLAR_BILLED_RATES[0].toLocaleString("en-US")} to the dollar, before card fees
              </p>
            </div>
            <div className="border-t border-white/[0.08] p-6 md:border-l md:border-t-0 md:p-8">
              <p className="text-[14px] text-white/55">{NAIRA_COMPARE.oursLabel}</p>
              <p className="mt-5 flex items-center gap-4 font-sora text-[clamp(2.75rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.05em] text-white">
                <span aria-hidden className="h-3 w-3 shrink-0 rounded-full bg-primary" />
                {naira(ours)}
              </p>
              <p className="mt-3 font-code text-[11px] text-white/40">
                set in Naira · ₦{Math.round(rate).toLocaleString("en-US")} to the dollar
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border-t border-white/[0.08]">
            <table className="w-full min-w-[720px] text-[13.5px]">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="p-4 pl-6 text-left md:pl-8">
                    <span className="sr-only">Plan</span>
                  </th>
                  {dollar.map((_, i) => (
                    <th key={i} className="p-4 text-left font-code text-[10.5px] font-normal uppercase tracking-[0.14em] text-white/35">
                      Month {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-code">
                <tr className="border-b border-white/[0.06]">
                  <td className="p-4 pl-6 font-sans text-white/55 md:pl-8">${usd}, billed in dollars</td>
                  {dollar.map((d, i) => (
                    <td key={i} className={cn("p-4", i > 0 && d > dollar[i - 1] ? "text-amber-200/80" : "text-white/45")}>
                      {naira(d)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 pl-6 font-sans text-white md:pl-8">MailVoidr Starter</td>
                  {dollar.map((_, i) => (
                    <td key={i} className="p-4 text-primary">
                      {naira(ours)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Reveal>
        <p className="mt-4 text-[12.5px] text-white/35">{NAIRA_COMPARE.note}</p>
      </div>
    </section>
  );
}
