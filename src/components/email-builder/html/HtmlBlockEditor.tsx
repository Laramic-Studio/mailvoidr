import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useBuilder } from '../builder-context';
import type { CodeEditorHandle } from './CodeEditor';
import { HtmlTools } from './HtmlTools';

/** Fetched when an HTML block is selected, because the code editor is large. */
const CodeEditor = lazy(() => import('./CodeEditor').then((file) => ({ default: file.CodeEditor })));

/** The code of one HTML block. The email beside it follows the typing. */
export function HtmlBlockEditor({ code, onChange }: { code: string; onChange: (code: string) => void }) {
  const { variables } = useBuilder();
  const codeRef = useRef<CodeEditorHandle>(null);
  /** What was typed here, from the code last received on. Fast typing runs ahead of `code`. */
  const typed = useRef([code]);
  /** Goes up when the code changed somewhere else, such as by undo, so the editor begins again with it. */
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const at = typed.current.indexOf(code);
    typed.current = at < 0 ? [code] : typed.current.slice(at);
    if (at < 0) setRevision((current) => current + 1);
  }, [code]);

  return (
    <div className="flex h-80 flex-col overflow-hidden rounded-[1.25rem] border border-border/60 bg-background">
      <HtmlTools code={code} variables={variables} onInsert={(text) => codeRef.current?.insert(text)} />
      <Suspense fallback={<Loader2 aria-label="Opening the code" className="m-auto h-4 w-4 animate-spin text-muted-foreground" />}>
        <CodeEditor key={revision} ref={codeRef} initial={code} label="HTML of this block" className="flex-1" onChange={(next) => { typed.current.push(next); onChange(next); }} />
      </Suspense>
    </div>
  );
}
