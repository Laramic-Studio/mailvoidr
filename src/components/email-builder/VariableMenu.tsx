import { Braces } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { TemplateVariable } from '@/types';
import { ToolButton } from './ToolButton';

interface VariableMenuProps {
  variables: TemplateVariable[];
  onOpen?: () => void;
  /** Gets the variable as it is written in the email, such as {{name}}. */
  onInsert: (placeholder: string) => void;
}

/** The variables this email can use. Picking one inserts it. */
export function VariableMenu({ variables, onOpen, onInsert }: VariableMenuProps) {
  const known = variables.filter((variable) => variable.key.trim());

  return (
    <DropdownMenu modal={false} onOpenChange={(open) => { if (open) onOpen?.(); }}>
      <DropdownMenuTrigger asChild><ToolButton icon={Braces} label="Insert a variable" onMouseDown={undefined} /></DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="max-h-72 w-60 overflow-y-auto" onCloseAutoFocus={(event) => event.preventDefault()}>
        {known.length === 0 && <p className="px-3 py-2 text-[13px] text-muted-foreground">No variables yet. Type one in the email, such as {'{{name}}'}, and it shows up here.</p>}
        {known.map((variable) => (
          <DropdownMenuItem key={variable.key} onSelect={() => setTimeout(() => onInsert(`{{${variable.key}}}`), 0)}>
            <span className="flex-1 truncate">{variable.label || variable.key}</span>
            <span className="ml-3 font-code text-[11.5px] text-muted-foreground">{`{{${variable.key}}}`}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
