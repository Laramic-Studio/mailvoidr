import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ToolButton } from '../ToolButton';

/** Back to the list of templates. It asks first when there is unsaved work. */
export function BackButton({ unsaved }: { unsaved: boolean }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const leave = () => navigate('/dashboard/templates');
  return (
    <>
      <ToolButton icon={ArrowLeft} label="Back to templates" onClick={() => (unsaved ? setAsking(true) : leave())} />
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Leave without saving?"
        description="Your latest changes to this template will be lost."
        confirmLabel="Leave"
        onConfirm={leave}
      />
    </>
  );
}
