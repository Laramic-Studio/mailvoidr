import { EmptyState, EmptyStateButton } from '@/components/EmptyState';

export function AudiencesEmpty({ onImport }: { onImport?: () => void }) {
  return (
    <EmptyState
      art="team"
      title="No audiences yet"
      description="Collect subscribers with a form or import a list you have consent for."
      action={onImport &&
        <div className="flex flex-wrap justify-center gap-2">
          <EmptyStateButton to="/dashboard/forms">Create a form</EmptyStateButton>
          <EmptyStateButton variant="secondary" onClick={onImport}>Import CSV</EmptyStateButton>
        </div>
      }
    />
  );
}
