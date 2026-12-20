import { MeterCell } from '@/components/avara/MeterCell';
import { Panel } from '@/components/avara/Panel';
import type { CampaignReport } from '@/types/newsletter';

/** The links people clicked, most clicked first. */
export function TopLinksPanel({ links }: { links: CampaignReport['top_links'] }) {
  const max = Math.max(0, ...links.map((link) => link.unique_clicks));
  return (
    <Panel title="Links clicked" description={links.length ? 'People who clicked, for each link' : undefined}>
      {links.length === 0 ? (
        <p className="px-6 pb-8 pt-2 text-[13.5px] text-muted-foreground">Nobody has clicked a link yet.</p>
      ) : (
        <ul className="divide-y divide-foreground/[0.06] px-6 pb-3 text-[13.5px]">
          {links.map((link) => (
            <li key={link.url} className="grid grid-cols-[1fr_auto] items-center gap-6 py-3 sm:grid-cols-[1fr_11rem]">
              <span title={link.url} className="truncate">{link.url}</span>
              <MeterCell value={link.unique_clicks} max={max} />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
