import { usePlans } from "@/hooks/usePlans";
import { TRAY } from "@/components/avara/styles";
import { Reveal } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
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
    <section data-testid="pricing-naira" className="relative px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title={NAIRA_COMPARE.title}>{NAIRA_COMPARE.body}</SectionHeading>

        <Reveal className={cn(TRAY, "mt-12 overflow-hidden")}>
          <div className="grid md:grid-cols-2">
            <div className="p-6 md:p-8">
              <p className="text-[14px] text-muted-foreground">{`A $${usd} plan, paid in dollars`}</p>
              <p className="mt-5 text-[clamp(2.75rem,5vw,4.5rem)] font-normal leading-none tracking-[-0.045em] text-muted-foreground">{naira(dollar[0])}</p>
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                at ₦{DOLLAR_BILLED_RATES[0].toLocaleString("en-US")} to the dollar, before card fees
              </p>
            </div>
            <div className="border-t border-border/50 p-6 md:border-l md:border-t-0 md:p-8">
              <p className="text-[14px] text-muted-foreground">{NAIRA_COMPARE.oursLabel}</p>
              <p className="mt-5 flex items-center gap-4 text-[clamp(2.75rem,5vw,4.5rem)] font-normal leading-none tracking-[-0.045em]">
                <span aria-hidden className="h-3 w-3 shrink-0 rounded-full bg-primary" />
                {naira(ours)}
              </p>
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                set in Naira · ₦{Math.round(rate).toLocaleString("en-US")} to the dollar
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border-t border-border/50">
            <table className="w-full min-w-[720px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="p-4 pl-6 text-left md:pl-8">
                    <span className="sr-only">Plan</span>
                  </th>
                  {dollar.map((_, i) => (
                    <th key={i} className="p-4 text-left text-[12.5px] font-normal text-muted-foreground">
                      Month {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                <tr className="border-b border-border/50">
                  <td className="p-4 pl-6 text-muted-foreground md:pl-8">${usd}, paid in dollars</td>
                  {dollar.map((d, i) => (
                    <td key={i} className={cn("p-4", i > 0 && d > dollar[i - 1] ? "text-amber-700 dark:text-amber-200/80" : "text-muted-foreground")}>
                      {naira(d)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 pl-6 md:pl-8">Mailvoidr Starter</td>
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
        <p className="mt-4 px-2 text-[13px] text-muted-foreground">{NAIRA_COMPARE.note}</p>
      </div>
    </section>
  );
}
