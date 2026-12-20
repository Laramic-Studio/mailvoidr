import { CodePanel } from '@/components/avara/CodePanel';
import { Facts } from '@/components/avara/Facts';
import { DRAWER } from '@/components/avara/styles';
import { formatTimestamp } from '@/components/email-logs/formatTimestamp';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useLastValue } from '@/hooks/useLastValue';
import { deliveryResult, formatDuration } from '@/lib/webhook-delivery';
import type { WebhookDelivery } from '@/types';
import { DeliveryPill } from './deliveryColumns';
import { ResendFooter } from './ResendFooter';

/** One delivery in full: what we sent and what came back. Open while `delivery` is set. */
export function DeliveryDrawer({ delivery, onClose }: { delivery: WebhookDelivery | null; onClose: () => void }) {
  // Keeps the last one on screen while the drawer slides shut.
  const shown = useLastValue(delivery);

  return (
    <Sheet open={Boolean(delivery)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent data-testid="webhook-drawer" className={DRAWER}>
        {shown && (
          <>
            <header className="px-6 pb-5 pr-14 pt-6">
              <SheetTitle className="truncate font-code text-[16px] font-medium">{shown.event}</SheetTitle>
              <div className="mt-3"><DeliveryPill delivery={shown} /></div>
              <SheetDescription className="mt-3 text-[13.5px]">{deliveryResult(shown).detail}</SheetDescription>
            </header>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <Facts
                className="px-0"
                rows={[
                  ['Sent to', shown.endpoint?.url ?? '—'],
                  ['Sent', formatTimestamp(shown.created_at)],
                  ['Reply time', shown.outcome === 'paused' ? '—' : formatDuration(shown.duration_ms)],
                  ['Times sent', shown.attempts],
                  ['Delivery ID', shown.id],
                ]}
              />
              <h4 className="mb-3 mt-4 text-[13px] font-medium">What we sent</h4>
              <CodePanel language="json" filename="Request body" code={JSON.stringify(shown.payload, null, 2)} />
            </div>
            <ResendFooter delivery={shown} />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
