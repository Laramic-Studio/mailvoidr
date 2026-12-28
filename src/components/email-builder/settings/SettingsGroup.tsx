import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { FOCUS, SOFT } from '@/components/avara/styles';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

/** A titled set of settings that can be folded away. */
export function SettingsGroup({ title, startOpen = true, children }: { title: string; startOpen?: boolean; children: ReactNode }) {
  return (
    <Collapsible defaultOpen={startOpen} className="border-t border-border/60 py-1 first:border-t-0">
      <CollapsibleTrigger className={cn('group flex w-full items-center justify-between rounded-full py-2.5 text-[13.5px] font-medium', FOCUS)}>
        {title}
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform duration-500 group-data-[state=open]:rotate-180', SOFT)} />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 pb-4 pt-1">{children}</CollapsibleContent>
    </Collapsible>
  );
}
