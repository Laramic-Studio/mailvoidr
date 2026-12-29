import { useEffect, useRef, useState } from 'react';
import { holdStill } from '@/lib/email-builder/canvas-html';
import { cleanOwnHtml } from '@/lib/email-builder/own-html';
import { FONTS } from '@/lib/email-builder/theme';
import type { EmailTheme } from '@/lib/email-builder/types';

const MAX_HEIGHT = 8000;
const PAGE = '<!doctype html><html><body style="margin:0;display:flow-root;overflow-wrap:break-word"></body></html>';

/**
 * Someone's own HTML on the canvas, as tall as what is in it. The frame keeps its styles away from the editor,
 * and its sandbox has no `allow-scripts`, so nothing in it can run. Clicks go to the block around it.
 */
export function OwnHtmlFrame({ code, theme }: { code: string; theme: EmailTheme }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  /** Moving the block makes the browser load its frame again, empty, so every load fills it. */
  const [loads, setLoads] = useState(0);
  const [height, setHeight] = useState(24);

  useEffect(() => {
    const body = loads > 0 && frameRef.current?.contentDocument?.body;
    if (!body) return;
    body.innerHTML = cleanOwnHtml(code);
    holdStill(body);
    Object.assign(body.style, { fontFamily: FONTS[theme.font].stack, fontSize: '16px', lineHeight: '1.6', color: theme.text });
  }, [loads, code, theme.font, theme.text]);

  useEffect(() => {
    const body = loads > 0 && frameRef.current?.contentDocument?.body;
    if (!body) return;
    const observer = new ResizeObserver(() => setHeight(Math.min(MAX_HEIGHT, Math.max(24, Math.ceil(body.getBoundingClientRect().height)))));
    observer.observe(body);
    return () => observer.disconnect();
  }, [loads]);

  return (
    <iframe
      ref={frameRef}
      title="Your HTML"
      tabIndex={-1}
      sandbox="allow-same-origin"
      srcDoc={PAGE}
      onLoad={() => setLoads((current) => current + 1)}
      className="pointer-events-none block w-full border-0"
      style={{ height }}
    />
  );
}
