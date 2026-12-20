import { useEffect, useState } from 'react';
import { toastFailure } from '@/lib/toast';

/** Copies text, and says so for a moment. */
export function useCopy() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      toastFailure('Could not copy. Select the text and copy it yourself.');
    }
  };

  return { copied, copy };
}
