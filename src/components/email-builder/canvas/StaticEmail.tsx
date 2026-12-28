import { useLayoutEffect, useRef, useState } from 'react';
import type { EmailDocument, EmailTheme, LeafBlock } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';
import { partsOf } from '../blocks';
import { ColumnsLayout, blockSpacing } from './ColumnsLayout';
import { EmailPaper } from './EmailPaper';

function StaticLeaf({ block, theme }: { block: LeafBlock; theme: EmailTheme }) {
  const { View } = partsOf(block.type);
  return <div style={{ padding: `${block.space}px 0` }}><View block={block} theme={theme} /></div>;
}

/** The email as a still picture. */
function StaticEmail({ doc }: { doc: EmailDocument }) {
  const { blocks, theme } = doc;
  return (
    <EmailPaper doc={doc} width={theme.width}>
      {blocks.map((block, i) => block.type === 'columns' ? (
        <div key={block.id} style={blockSpacing(block, theme, { first: i === 0, last: i === blocks.length - 1 })}>
          <ColumnsLayout block={block} theme={theme} stacked={false}>
            {(column, inner) => block.columns[column].map((child) => <StaticLeaf key={child.id} block={child} theme={inner} />)}
          </ColumnsLayout>
        </div>
      ) : <StaticLeaf key={block.id} block={block} theme={theme} />)}
    </EmailPaper>
  );
}

/** A small picture of an email. Without `height` it is as tall as the email. */
export function EmailThumbnail({ doc, width, height, className }: { doc: EmailDocument; width: number; height?: number; className?: string }) {
  const contentRef = useRef<HTMLSpanElement>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const scale = width / doc.theme.width;

  useLayoutEffect(() => {
    const node = contentRef.current;
    if (!node || height) return;
    const observer = new ResizeObserver(() => setContentHeight(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [height]);

  return (
    <span aria-hidden className={cn('relative block w-full overflow-hidden', className)} style={{ height: height ?? contentHeight * scale, background: doc.theme.background }}>
      <span ref={contentRef} className="pointer-events-none absolute left-1/2 top-0 block" style={{ width: doc.theme.width, marginTop: height ? 16 : 0, transform: `translateX(-50%) scale(${scale})`, transformOrigin: 'top center' }}>
        <StaticEmail doc={doc} />
      </span>
    </span>
  );
}
