import { useCallback, useEffect, useRef, useState } from 'react';
import { fingerprint, parseDocument } from '@/lib/email-builder/parse';
import type { EmailDocument } from '@/lib/email-builder/types';
import type { TemplateDesign } from '@/types';

interface History {
  past: EmailDocument[];
  doc: EmailDocument;
  future: EmailDocument[];
}

const MAX_STEPS = 100;
const SAME_EDIT_MS = 800;

/**
 * The email being edited, with undo and a record of what is saved. `start` is unsaved work to begin with.
 * A new `design` replaces the email, unless it is the one this editor just handed over for saving.
 */
export function useEmailDocument(design: TemplateDesign | null | undefined, start?: EmailDocument) {
  const [savedDoc, setSavedDoc] = useState(() => parseDocument(design));
  const [history, setHistory] = useState<History>({ past: [], doc: start ?? savedDoc, future: [] });
  const loaded = useRef(fingerprint(design));
  const handedOver = useRef<EmailDocument | null>(null);
  const lastEdit = useRef({ key: '', at: 0 });
  const docRef = useRef(history.doc);
  docRef.current = history.doc;

  useEffect(() => {
    const incoming = fingerprint(design);
    if (handedOver.current && incoming === fingerprint(handedOver.current)) {
      loaded.current = incoming;
      setSavedDoc(handedOver.current);
      // Only once: opening an older version and coming back has to load this one again.
      handedOver.current = null;
      return;
    }
    if (incoming === loaded.current) return;
    loaded.current = incoming;
    const doc = parseDocument(design);
    setHistory({ past: [], doc, future: [] });
    setSavedDoc(doc);
  }, [design]);

  /** Quick edits that share a `key`, such as typing in one block, become one undo step. */
  const change = useCallback((edit: (doc: EmailDocument) => EmailDocument, key = '') => {
    const now = Date.now();
    const joins = key !== '' && lastEdit.current.key === key && now - lastEdit.current.at < SAME_EDIT_MS;
    lastEdit.current = { key, at: now };
    setHistory((current) => {
      const doc = edit(current.doc);
      if (doc === current.doc) return current;
      const past = joins ? current.past : [...current.past, current.doc].slice(-MAX_STEPS);
      return { past, doc, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    lastEdit.current.key = '';
    setHistory((current) => {
      const { past, doc, future } = current;
      return past.length ? { past: past.slice(0, -1), doc: past[past.length - 1], future: [doc, ...future] } : current;
    });
  }, []);

  const redo = useCallback(() => {
    lastEdit.current.key = '';
    setHistory((current) => {
      const { past, doc, future } = current;
      return future.length ? { past: [...past, doc], doc: future[0], future: future.slice(1) } : current;
    });
  }, []);

  /** The email as it is now, for saving. It counts as saved once it comes back as `design`. */
  const handOver = useCallback(() => {
    handedOver.current = docRef.current;
    return docRef.current;
  }, []);

  return {
    doc: history.doc, change, undo, redo, handOver,
    canUndo: history.past.length > 0, canRedo: history.future.length > 0, unsaved: history.doc !== savedDoc,
  };
}
