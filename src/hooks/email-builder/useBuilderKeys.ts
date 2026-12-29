import { useEffect, useRef } from 'react';
import type { EmailBuilderState } from './useEmailBuilder';

const OWN_KEYS = 'input,textarea,.cm-editor,[role=dialog],[role=alertdialog],[role=menu],[role=listbox]';

/** Undo, redo, delete and Escape. Fields, menus and dialogs keep their own keys. */
export function useBuilderKeys(builder: EmailBuilderState) {
  const latest = useRef(builder);
  latest.current = builder;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const { selected, undo, redo, remove, select } = latest.current;
      const target = event.target as HTMLElement;
      const key = event.key.toLowerCase();
      const command = event.metaKey || event.ctrlKey;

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
