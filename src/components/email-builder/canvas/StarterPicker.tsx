import { useMemo } from 'react';
import { CodeXml, Plus } from 'lucide-react';
import { Notice } from '@/components/avara/Notice';
import { FOCUS, SOFT, TRAY } from '@/components/avara/styles';
import { createBlock } from '@/lib/email-builder/blocks';
import { emptyDocument } from '@/lib/email-builder/parse';
import { STARTERS } from '@/lib/email-builder/starters';
import type { EmailDocument } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';
import type { TemplateVariable } from '@/types';
import { EmailThumbnail } from './StaticEmail';

const CARD = cn(TRAY, 'group w-full overflow-hidden p-2 text-left transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none', SOFT, FOCUS);
const NAME = 'block px-3 pb-2 pt-3 text-[13.5px] font-medium';
const EMPTY_PICTURE = 'grid h-56 place-items-center rounded-[1.25rem] border border-dashed border-border text-muted-foreground transition-colors duration-300 group-hover:border-foreground/40 group-hover:text-foreground';

const blank = (): EmailDocument => ({ ...emptyDocument(), blocks: [createBlock('text')] });

interface StarterPickerProps {
  /** There is HTML already, which saving a design would replace. */
  hasHtml: boolean;
  onWriteHtml: () => void;
  /** The only variables this email can fill in. Without it, a starter may bring its own. */
  onlyVariables?: TemplateVariable[];
  onStart: (doc: EmailDocument, variables: TemplateVariable[]) => void;
}

/** The first thing on an empty template: start from an email, or from nothing. */
export function StarterPicker({ hasHtml, onWriteHtml, onlyVariables, onStart }: StarterPickerProps) {
  const all = useMemo(() => STARTERS.map((starter) => ({ ...starter, doc: starter.create() })), []);
  const starters = onlyVariables ? all.filter(({ variables }) => variables.every(({ key }) => onlyVariables.some((known) => known.key === key))) : all;

  return (
    <div className="absolute inset-0 overflow-y-auto px-4 py-12">
      <div className="mx-auto max-w-[820px]">
        <h2 className="text-[26px] font-medium tracking-tight">Start your email</h2>
        <p className="mt-2 text-[14px] text-muted-foreground">Pick one and change anything, or begin with a blank page.</p>
        {hasHtml && <Notice className="mt-5">Your HTML stays as it is until you save a new design over it.</Notice>}
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <button type="button" data-testid="starter-blank" className={CARD} onClick={() => onStart(blank(), [])}>
            <span className={EMPTY_PICTURE}><Plus className="h-6 w-6" /></span>
            <span className={NAME}>Blank</span>
          </button>
          {starters.map(({ id, name, doc, variables }) => (
            <button key={id} type="button" data-testid={`starter-${id}`} className={CARD} onClick={() => onStart(doc, variables)}>
              <EmailThumbnail doc={doc} width={210} height={224} className="rounded-[1.25rem]" />
              <span className={NAME}>{name}</span>
            </button>
          ))}
          <button type="button" data-testid="starter-html" className={CARD} onClick={onWriteHtml}>
            <span className={EMPTY_PICTURE}><CodeXml className="h-6 w-6" /></span>
            <span className={NAME}>{hasHtml ? 'Back to your HTML' : 'Write HTML'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
