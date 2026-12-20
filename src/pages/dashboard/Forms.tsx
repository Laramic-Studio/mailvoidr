import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { FormsCard } from '@/components/signup-forms/FormsCard';
import { NewFormDialog } from '@/components/signup-forms/NewFormDialog';
import { useCanEdit } from '@/hooks/useCanEdit';

export default function Forms() {
  const canEdit = useCanEdit();
  const [creating, setCreating] = useState(false);

  return (
    <DashboardLayout>
      <PageHeader
        title="Signup forms"
        description="Let people join an audience from a link or your website."
        actions={canEdit && <PillButton primary icon={Plus} data-testid="form-new" onClick={() => setCreating(true)}>New form</PillButton>}
      />
      <FormsCard onCreate={canEdit ? () => setCreating(true) : undefined} />
      <NewFormDialog open={creating} onClose={() => setCreating(false)} />
    </DashboardLayout>
  );
}
