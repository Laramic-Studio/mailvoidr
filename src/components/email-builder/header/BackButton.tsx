import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import type { EditorPage } from '../editor-page';
import { ToolButton } from '../ToolButton';

/** Leaves the editor. It asks first when there is unsaved work. */
export function BackButton({ page, unsaved }: { page: EditorPage; unsaved: boolean }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <ToolButton icon={ArrowLeft} label={page.backLabel} onClick={() => (unsaved ? setAsking(true) : page.onLeave())} />
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Leave without saving?"
        description="Your latest changes to this email will be lost."
        confirmLabel="Leave"
        onConfirm={page.onLeave}
      />
    </>
  );
}
