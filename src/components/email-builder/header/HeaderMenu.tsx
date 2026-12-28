import { History, MoreHorizontal, Settings2, Type } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ToolButton } from '../ToolButton';
import type { TemplateActions } from './BuilderHeader';

/** The less used parts of a template. */
export function HeaderMenu({ template }: { template: TemplateActions }) {
  const items = [
    { label: 'Subject', icon: Type, onSelect: template.onEditSubject },
    { label: 'Details and variables', icon: Settings2, onSelect: template.onOpenDetails },
    { label: 'Versions', icon: History, onSelect: template.onOpenVersions },
  ];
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
