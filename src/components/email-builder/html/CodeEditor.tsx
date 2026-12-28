import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { indentWithTab, redo, redoDepth, undo, undoDepth } from '@codemirror/commands';
import { html } from '@codemirror/lang-html';
import { EditorView, keymap } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { cn } from '@/lib/utils';
import { CODE_COLOURS, codeTheme } from './code-theme';

export interface CodeEditorHandle {
  undo: () => void;
  redo: () => void;
  /** Writes over the selection, or at the caret. */
  insert: (text: string) => void;
}

export interface CodeHistory {
  canUndo: boolean;
  canRedo: boolean;
}

interface CodeEditorProps {
  /** Read once. Give the editor a new `key` to load other code. */
  initial: string;
  label: string;
  onChange: (code: string, history: CodeHistory) => void;
  className?: string;
}

/** A place to write HTML, with colours, line numbers, search and undo. Escape, then Tab, leaves it by keyboard. */
export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(function CodeEditor({ initial, label, onChange, className }, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const first = useRef({ initial, label });
  const changed = useRef(onChange);
  changed.current = onChange;

  useEffect(() => {
    const view = new EditorView({
      parent: hostRef.current,
      doc: first.current.initial,
      extensions: [
        basicSetup,
        keymap.of([indentWithTab]),
        html(),
        codeTheme,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': first.current.label }),
        EditorView.updateListener.of(({ docChanged, state }) => {
          if (docChanged) changed.current(state.doc.toString(), { canUndo: undoDepth(state) > 0, canRedo: redoDepth(state) > 0 });
        }),
      ],
    });
    viewRef.current = view;
    return () => view.destroy();
  }, []);

  useImperativeHandle(ref, () => ({
    undo: () => { undo(viewRef.current); },
    redo: () => { redo(viewRef.current); },
    insert: (text) => {
      const view = viewRef.current;
      view.dispatch(view.state.replaceSelection(text), { scrollIntoView: true, userEvent: 'input' });
      view.focus();
    },
  }), []);

  return <div ref={hostRef} className={cn('min-h-0 overflow-hidden', CODE_COLOURS, className)} />;
});
