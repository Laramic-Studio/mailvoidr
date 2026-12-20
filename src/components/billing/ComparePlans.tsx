import { Fragment } from 'react';
import { Check } from 'lucide-react';
import { Panel } from '@/components/avara/Panel';
import { PRICING_COMPARE, PRICING_TIERS } from '@/content/marketing/pricing';
import { cn } from '@/lib/utils';

const FIRST = 'sticky left-0 z-10 bg-card pl-6 pr-4 text-left font-normal';

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="h-4 w-4 text-primary" aria-label="Included" />;
  if (value === false) return <span role="img" aria-label="Not included" className="block h-px w-3 bg-muted-foreground/40" />;
  return <>{value}</>;
}

/** Every plan side by side, with the one they are on tinted. */
export function ComparePlans({ currentSlug }: { currentSlug: string }) {
  const tint = (slug: string | undefined) => slug === currentSlug && 'bg-primary/[0.06]';

  return (
    <Panel title="Compare plans" className="overflow-hidden">
      <div className="overflow-x-auto pb-5">
        <table className="w-full min-w-[860px] border-separate border-spacing-0 text-[13px] tabular-nums">
          <thead>
            <tr>
              <td className={cn(FIRST, 'w-[24%]')} />
              {PRICING_TIERS.map((tier) => (
                <th key={tier.slug} scope="col" aria-current={tier.slug === currentSlug || undefined} className={cn('rounded-t-[0.9rem] px-3.5 py-3 text-left font-medium', tint(tier.slug))}>
                  {tier.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PRICING_COMPARE.map((group) => (
              <Fragment key={group.group}>
                <tr>
                  <th scope="rowgroup" className={cn(FIRST, 'pb-2 pt-5 !font-medium')}>{group.group}</th>
                  {PRICING_TIERS.map((tier) => <td key={tier.slug} className={cn(tint(tier.slug))} />)}
                </tr>
                {group.rows.map(([feature, ...values]) => (
                  <tr key={feature}>
                    <th scope="row" className={cn(FIRST, 'border-t border-foreground/[0.06] py-2.5 text-muted-foreground')}>{feature}</th>
                    {values.map((value, index) => (
                      <td key={PRICING_TIERS[index].slug} className={cn('border-t border-foreground/[0.06] px-3.5 py-2.5', tint(PRICING_TIERS[index].slug))}>
                        <Cell value={value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
