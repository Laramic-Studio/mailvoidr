import { useRef } from 'react';
import { Braces } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { restoreSelection, saveSelection } from '@/lib/email-builder/selection';
import { ToolButton } from '../ToolButton';
import { useBuilder } from '../builder-context';

/** Puts a variable, such as {{name}}, where the caret is. */
export function VariableMenu() {
  const { variables } = useBuilder();
  const range = useRef<Range | null>(null);
  const known = variables.filter((variable) => variable.key.trim());

  return (
    <DropdownMenu modal={false} onOpenChange={(open) => { if (open) range.current = saveSelection(); }}>
      <DropdownMenuTrigger asChild><ToolButton icon={Braces} label="Insert a variable" onMouseDown={undefined} /></DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="max-h-72 w-60 overflow-y-auto" onCloseAutoFocus={(event) => event.preventDefault()}>
        {known.length === 0 && <p className="px-3 py-2 text-[13px] text-muted-foreground">No variables yet. Type one in the email, such as {'{{name}}'}, and it shows up here.</p>}
        {known.map((variable) => (
          <DropdownMenuItem
            key={variable.key}
            onSelect={() => setTimeout(() => {
              if (restoreSelection(range.current)) document.execCommand('insertText', false, `{{${variable.key}}}`);
            }, 0)}
          >
            <span className="flex-1 truncate">{variable.label || variable.key}</span>
            <span className="ml-3 font-code text-[11.5px] text-muted-foreground">{`{{${variable.key}}}`}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
