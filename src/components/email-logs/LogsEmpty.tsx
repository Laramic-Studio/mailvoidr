import { Send } from 'lucide-react';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';

export function LogsEmpty({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return filtered ? (
    <EmptyState
      art="search"
      testId="logs-empty-filtered"
      title="No sends match your filters"
      description="Try a different search term, status or date range."
      action={
        <EmptyStateButton variant="secondary" onClick={onClear} testId="logs-clear-filters">
          Clear filters
        </EmptyStateButton>
      }
    />
  ) : (
    <EmptyState
      art="send"
      testId="logs-empty"
      title="No sends yet"
      description="Every email you send through MailVoidr shows up here."
      action={
        <EmptyStateButton to="/dashboard/send" icon={Send} testId="logs-empty-send">
          Send an email
        </EmptyStateButton>
      }
    />
  );
}
