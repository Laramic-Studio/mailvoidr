import { useEffect, useRef, useState } from 'react';
import { Bold, Check, Italic, Link2, List, Underline } from 'lucide-react';
import { completeLink } from '@/lib/email-builder/sanitize';
import { linkAt, restoreSelection, saveSelection } from '@/lib/email-builder/selection';
import { ToolButton } from '../ToolButton';

const MARKS = [
  { command: 'bold', label: 'Bold', icon: Bold },
  { command: 'italic', label: 'Italic', icon: Italic },
  { command: 'underline', label: 'Underline', icon: Underline },
  { command: 'insertUnorderedList', label: 'Bulleted list', icon: List },
];

/** Which marks apply where the caret is. */
function useActiveMarks() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const read = () => {
      const inText = document.activeElement instanceof HTMLElement && document.activeElement.isContentEditable;
      setActive(inText ? MARKS.filter((mark) => document.queryCommandState(mark.command)).map((mark) => mark.command).join() : '');
    };
    document.addEventListener('selectionchange', read);
    return () => document.removeEventListener('selectionchange', read);
  }, []);
  return active.split(',');
}

/** Bold, italic, lists and links for a text block. */
export function FormatTools() {
  const active = useActiveMarks();
  const range = useRef<Range | null>(null);
  const [link, setLink] = useState<string | null>(null);

  const applyLink = () => {
    const href = completeLink(link ?? '');
    setLink(null);
    if (!restoreSelection(range.current)) return;
    if (!href) document.execCommand('unlink');
    else if (window.getSelection()?.isCollapsed && !linkAt(range.current)) {
      document.execCommand('insertHTML', false, `<a href="${href.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">${href.replace(/</g, '&lt;')}</a>`);
    } else document.execCommand('createLink', false, href);
  };

  if (link !== null) {
    return (
      <form className="flex items-center gap-1 pl-3" onSubmit={(event) => { event.preventDefault(); applyLink(); }}>
        <input
          autoFocus
          aria-label="Link address"
          placeholder="Paste a link"
          value={link}
          onChange={(event) => setLink(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); setLink(null); restoreSelection(range.current); } }}
          className="h-8 w-52 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
        />
        <ToolButton icon={Check} label="Save link" type="submit" />
      </form>
    );
  }

  return (
    <>
      {MARKS.map(({ command, label, icon }) => (
        <ToolButton key={command} icon={icon} label={label} active={active.includes(command)} onClick={() => document.execCommand(command)} />
      ))}
      <ToolButton icon={Link2} label="Link" onClick={() => { range.current = saveSelection(); if (range.current) setLink(linkAt(range.current)); }} />
    </>
  );
}
