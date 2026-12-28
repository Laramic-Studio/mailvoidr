import { useRef } from 'react';
import { restoreSelection, saveSelection } from '@/lib/email-builder/selection';
import { useBuilder } from '../builder-context';
import { VariableMenu } from '../VariableMenu';

/** Puts a variable where the caret is on the canvas. */
export function CaretVariableMenu() {
  const { variables } = useBuilder();
  const range = useRef<Range | null>(null);
  return (
    <VariableMenu
      variables={variables}
      onOpen={() => { range.current = saveSelection(); }}
      onInsert={(placeholder) => { if (restoreSelection(range.current)) document.execCommand('insertText', false, placeholder); }}
    />
  );
}
