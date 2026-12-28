import { useEffect, useRef } from 'react';
import type { EmailBuilderState } from './useEmailBuilder';

const OWN_KEYS = 'input,textarea,[role=dialog],[role=alertdialog],[role=menu],[role=listbox]';

/** Save, undo, redo, delete and Escape. Fields, menus and dialogs keep their own keys. */
export function useBuilderKeys(builder: EmailBuilderState, onSave: () => void) {
  const latest = useRef({ builder, onSave });
  latest.current = { builder, onSave };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const { builder: { selected, undo, redo, remove, select }, onSave: save } = latest.current;
      const target = event.target as HTMLElement;
      const key = event.key.toLowerCase();
      const command = event.metaKey || event.ctrlKey;

      if (command && key === 's') {
        event.preventDefault();
        if (!event.repeat) save();
        return;
      }
      if (event.defaultPrevented || target.closest?.(OWN_KEYS)) return;

      if (command && (key === 'z' || key === 'y')) {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) redo();
        else undo();
      } else if (key === 'escape') {
        target.blur?.();
        select(null);
      } else if ((key === 'delete' || key === 'backspace') && selected && !target.isContentEditable) {
        event.preventDefault();
        remove(selected.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
