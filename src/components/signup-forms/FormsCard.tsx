import { useNavigate } from 'react-router-dom';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import { useForms } from '@/hooks/useNewsletter';
import { formColumns } from './formColumns';

/** The workspace's signup forms, or one audience's. */
export function FormsCard({ audienceId, onCreate }: { audienceId?: string; onCreate?: () => void }) {
  const navigate = useNavigate();
  const query = useForms(audienceId);

  return (
    <TableCard
      subject="signup forms"
      query={query}
      rows={query.data?.data ?? []}
      columns={formColumns(!audienceId)}
      rowTestId={(form) => `form-${form.id}`}
      onRowClick={(form) => navigate(`/dashboard/forms/${form.id}`)}
      empty={
        <EmptyState
          art="pages"
          title="No signup forms yet"
          description="Share a form as a link, or put it on your website."
          action={onCreate && <EmptyStateButton onClick={onCreate}>New form</EmptyStateButton>}
        />
      }
    />
  );
}
