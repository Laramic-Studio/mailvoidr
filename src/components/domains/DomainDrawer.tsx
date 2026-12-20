import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { StatusPill } from '@/components/avara/StatusPill';
import { DRAWER } from '@/components/avara/styles';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import type { DomainActions } from '@/hooks/useDomainActions';
import type { VerifiedDomain } from '@/types';
import { DnsRecord } from './DnsRecord';
import { domainStatus } from './domainStatus';
import { RecordTags } from './RecordTags';

/** One domain and the DNS records it needs. */
export function DomainDrawer({ domains, actions }: { domains: VerifiedDomain[]; actions: DomainActions }) {
  const open = domains.find((domain) => domain.id === actions.openId);
  // Keeps the last domain on screen while the drawer slides shut.
  const [shown, setShown] = useState(open);
  if (open && open !== shown) setShown(open);

  const verifying = shown !== undefined && actions.verifyingId === shown.id;

  return (
    <Sheet open={Boolean(open)} onOpenChange={(next) => !next && actions.setOpenId(null)}>
      <SheetContent data-testid="domain-drawer" className={DRAWER}>
        {shown && (
          <>
            <header className="px-6 pb-5 pr-14 pt-6">
              <SheetTitle className="truncate text-lg font-medium tracking-tight">{shown.domain}</SheetTitle>
              <SheetDescription className="mt-1 text-[13px]">
                {shown.status === 'verified' ? 'Verified. Keep these records in place.' : 'Add these records at your DNS provider, then click Verify.'}
              </SheetDescription>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusPill status={domainStatus(shown)} />
                <RecordTags records={shown.records} />
              </div>
            </header>
            <ul className="flex-1 space-y-3 overflow-y-auto px-6 pb-6">
              {shown.dns_records.map((record) => (
                <DnsRecord key={record.purpose} record={record} />
              ))}
            </ul>
            <footer className="flex items-center justify-between gap-4 border-t border-border/60 px-6 py-4">
              <p className="text-[12.5px] text-muted-foreground">DNS changes can take a while to show up.</p>
              <PillButton primary icon={RefreshCw} busy={verifying} disabled={verifying} onClick={() => void actions.verifyDomain(shown.id)}>
                Verify
              </PillButton>
            </footer>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
