import { useMemo } from 'react';
import { LayoutTemplate } from 'lucide-react';
import { FOCUS, SOFT } from '@/components/avara/styles';
import type { ReadySection } from '@/lib/email-builder/sections';
import { cn } from '@/lib/utils';
import { useBuilder } from '../builder-context';
import { EmailThumbnail } from '../canvas/StaticEmail';
import { useLibraryDrag } from './useLibraryDrag';

/** A ready-made section, drawn in the email's own colours. */
export function SectionCard({ section, onAdded }: { section: ReadySection; onAdded: () => void }) {
  const { doc, insertNext } = useBuilder();
  const blocks = useMemo(() => section.create(), [section]);
  const onPointerDown = useLibraryDrag({ label: section.name, icon: LayoutTemplate, create: section.create, topLevelOnly: true });

  return (
    <button
      type="button"
      data-testid={`add-section-${section.id}`}
      onPointerDown={onPointerDown}
      onClick={() => { insertNext(section.create()); onAdded(); }}
      className={cn('block w-full select-none rounded-[1.25rem] p-1 text-left ring-1 ring-border transition-shadow duration-300 hover:ring-foreground/30', SOFT, FOCUS)}
    >
      <EmailThumbnail doc={{ ...doc, theme: { ...doc.theme, background: doc.theme.surface }, blocks }} width={230} className="rounded-[1rem]" />
      <span className="block px-2.5 py-2 text-[13px]">{section.name}</span>
    </button>
  );
}
