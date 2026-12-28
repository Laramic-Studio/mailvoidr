import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { EditorPage } from '../editor-page';
import { ToolButton } from '../ToolButton';

/** The less used things the page can do. */
export function HeaderMenu({ items }: { items: EditorPage['menu'] }) {
  if (!items.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><ToolButton icon={MoreHorizontal} label="More" onMouseDown={undefined} /></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {items.map(({ label, icon: Icon, onSelect }) => (
          <DropdownMenuItem key={label} onSelect={onSelect}><Icon className="mr-3 h-4 w-4" />{label}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
