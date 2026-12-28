import { useCallback, useEffect, useRef, useState } from 'react';
import { tidyPlaceholders } from '@/lib/templates/placeholders';

/** The server trims what it stores, so the edges do not count as a change. */
const same = (a: string, b: string) => a.trim() === b.trim();

/**
 * The HTML being written and whether it is saved. `start` is unsaved work to begin with.
 * New `saved` HTML replaces it, unless it is what this editor just handed over for saving.
 */
export function useHtmlDocument(saved: string, start = saved) {
  const [code, setCode] = useState(start);
  /** Goes up when other HTML is loaded, so the code editor begins again with it. */
  const [revision, setRevision] = useState(0);
  const loaded = useRef(saved);
  const handedOver = useRef<string | null>(null);

  useEffect(() => {
    if (same(saved, loaded.current)) return;
    loaded.current = saved;
    const justSaved = handedOver.current !== null && same(saved, handedOver.current);
    handedOver.current = null;
    if (justSaved) return;
    setCode(saved);
    setRevision((current) => current + 1);
  }, [saved]);

  const handOver = useCallback(() => {
    const html = tidyPlaceholders(code);
    handedOver.current = html;
    return html;
  }, [code]);

  return { code, setCode, revision, handOver, unsaved: !same(tidyPlaceholders(code), saved) };
}
