import { useMemo, useState } from 'react';
import { PillTabs } from '@/components/avara/PillTabs';
import { EmailFrame } from '@/components/email/EmailFrame';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useLastValue } from '@/hooks/useLastValue';
import type { MarketplaceActions } from '@/hooks/useMarketplaceActions';
import { marketplaceByline, marketplacePreview } from '@/lib/templates/marketplace';
import { AddTemplateButton } from './AddTemplateButton';

const WIDTHS = [{ value: 'desktop', label: 'Computer' }, { value: 'mobile', label: 'Phone' }];

/** The whole email at computer or phone width, with the button to take it. */
export function MarketplacePreviewDialog({ actions }: { actions: MarketplaceActions }) {
  const [width, setWidth] = useState('desktop');
  // Keeps the email on screen while the dialog closes.
  const item = useLastValue(actions.previewing);
  const preview = useMemo(() => item && marketplacePreview(item), [item]);

  return (
    <Dialog open={Boolean(actions.previewing)} onOpenChange={(open) => !open && actions.setPreviewing(null)}>
      <DialogContent data-testid="marketplace-preview" className="flex h-[88dvh] max-w-4xl flex-col gap-4 overflow-hidden p-4 sm:p-5">
        {item && preview && (
          <>
            <header className="min-w-0 pl-1 pr-12">
              <DialogTitle className="truncate">{item.name}</DialogTitle>
              <DialogDescription className="mt-1 truncate">{marketplaceByline(item)}</DialogDescription>
              {item.description && <p className="mt-2 line-clamp-2 text-[13.5px]">{item.description}</p>}
            </header>
            <p className="truncate px-1 text-[13.5px]">
              <span className="text-muted-foreground">Subject: </span>
              {preview.subject || 'None'}
            </p>
            <div className="min-h-0 flex-1">
              {preview.html ? (
                <EmailFrame html={preview.html} narrow={width === 'mobile'} className="min-h-0" />
              ) : (
                <p className="py-14 text-center text-[13.5px] text-muted-foreground">This template has no preview.</p>
              )}
            </div>
            <footer className="flex items-center justify-between gap-3">
              <div className="max-sm:hidden">
                <PillTabs label="Preview width" items={WIDTHS} value={width} onChange={setWidth} testId="marketplace-width" />
              </div>
              <div className="ml-auto">
                <AddTemplateButton item={item} actions={actions} primary />
              </div>
            </footer>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
