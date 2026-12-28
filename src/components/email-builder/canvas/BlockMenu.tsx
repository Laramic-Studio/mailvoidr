import type { ReactNode } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LIBRARY } from '@/lib/email-builder/library';
import type { Block } from '@/lib/email-builder/types';

const ITEMS = LIBRARY.flatMap(({ items }) => items);

/** The list of blocks that opens from the "+" between blocks and from typing "/". */
export function BlockMenu({ open, onOpenChange, onPick, nested, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (block: Block) => void;
  /** Inside a column, where columns are not offered. */
  nested: boolean;
  children: ReactNode;
}) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange} modal={false}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="max-h-80 w-52 overflow-y-auto" onCloseAutoFocus={(event) => event.preventDefault()}>
        {ITEMS.filter((item) => !nested || !item.topLevelOnly).map(({ id, label, icon: Icon, create }) => (
          <DropdownMenuItem key={id} textValue={label} onSelect={() => onPick(create())}>
            <Icon className="mr-3 h-4 w-4 shrink-0" />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
