import { useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { escapeHtml, isBlankHtml, sanitizeRichText } from '@/lib/email-builder/sanitize';
import { cn } from '@/lib/utils';

const EMPTY_PARAGRAPH = '<p><br></p>';
/** Spacing for paragraphs, lists and links. It matches the styles in `lib/email-builder/blocks/text.ts`. */
export const RICH_TEXT = '[&_a]:underline [&_a]:[color:var(--email-accent)] [&_li]:mb-1 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&>*:last-child]:mb-0';

interface EditableTextProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  /** Keeps bold, links and lists. Otherwise the value is plain text on one line. */
  rich?: boolean;
  autoFocus?: boolean;
  style?: CSSProperties;
  className?: string;
  onEnter?: () => void;
  onSlash?: () => void;
  onEraseEmpty?: () => void;
}

/** Text you type straight onto the email. */
export function EditableText({ value, onChange, label, placeholder, rich, autoFocus, style, className, onEnter, onSlash, onEraseEmpty }: EditableTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const emitted = useRef<string | null>(null);
  const blank = rich ? isBlankHtml(value) : !value;

  // Writing the DOM moves the caret, so it only happens when the value came from elsewhere (undo, load).
  useLayoutEffect(() => {
    if (!ref.current || value === emitted.current) return;
    ref.current.innerHTML = rich ? sanitizeRichText(value) : escapeHtml(value);
    emitted.current = value;
  }, [value, rich]);

  useEffect(() => {
    if (!autoFocus) return;
    // Waits for the menu that added the block to close and let go of the focus.
    const timer = setTimeout(() => {
      const node = ref.current;
      if (!node) return;
      node.focus();
      const range = document.createRange();
      range.selectNodeContents(rich ? node.lastElementChild ?? node : node);
      range.collapse(false);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }, 30);
    return () => clearTimeout(timer);
  }, [autoFocus, rich]);

  const emit = () => {
    const node = ref.current;
    if (!node) return;
    const next = rich ? sanitizeRichText(node.innerHTML) : (node.textContent ?? '').replace(/\u00a0/g, ' ');
    emitted.current = next;
    onChange(next);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const run = (action?: () => void) => {
      if (!action) return;
      event.preventDefault();
      event.stopPropagation();
      action();
    };
    if (event.key === 'Enter' && !rich) run(onEnter ?? (() => {}));
    else if (event.key === '/' && blank) run(onSlash);
    else if (event.key === 'Backspace' && blank) run(onEraseEmpty);
  };

  return (
    <div className={cn('relative', className)}>
      {blank && <span aria-hidden className="pointer-events-none absolute inset-0 select-none truncate opacity-40" style={style}>{placeholder}</span>}
      <div
        ref={ref}
        role="textbox"
        aria-label={label}
        aria-multiline={Boolean(rich)}
        contentEditable
        suppressContentEditableWarning
        spellCheck
        className={cn('min-h-[1em] cursor-text break-words outline-none', rich && RICH_TEXT)}
        style={style}
        onFocus={() => {
          if (!rich || !ref.current) return;
          document.execCommand('defaultParagraphSeparator', false, 'p');
          if (!ref.current.innerHTML) ref.current.innerHTML = EMPTY_PARAGRAPH;
        }}
        onInput={emit}
        onKeyDown={onKeyDown}
        onPaste={(event) => {
          event.preventDefault();
          const text = event.clipboardData.getData('text/plain');
          document.execCommand('insertText', false, rich ? text : text.replace(/\s+/g, ' '));
        }}
        onDrop={(event) => event.preventDefault()}
      />
    </div>
  );
}
