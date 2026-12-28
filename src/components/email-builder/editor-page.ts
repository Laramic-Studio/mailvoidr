import type { LucideIcon } from 'lucide-react';
import type { TemplateDesign } from '@/types';

/** What the page around the editor knows and can do. Templates and campaigns each make one. */
export interface EditorPage {
  name: string;
  subject: string;
  /** Left out where the subject is edited somewhere else. */
  onEditSubject?: () => void;
  /** An older version is on screen, so saving makes it the newest one. */
  isOlderVersion?: boolean;
  /** It was never saved. */
  isNew: boolean;
  /** There is an email already, but not one this editor can open. */
  isHtmlOnly: boolean;
  saving: boolean;
  saveLabel: string;
  onSave: () => void;
  backLabel: string;
  onLeave: () => void;
  menu: { label: string; icon: LucideIcon; onSelect: () => void }[];
}

/** How the page gets the email out of the editor. */
export interface EmailEditorHandle {
  /** Nothing has been made yet, so there is nothing to save. */
  isEmpty: () => boolean;
  exportDesign: () => Promise<{ html: string; design: TemplateDesign }>;
}
