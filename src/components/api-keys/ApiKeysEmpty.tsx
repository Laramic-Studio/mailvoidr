import { Plus } from 'lucide-react';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import type { ApiKeyEnvironment } from '@/constants/api-keys';

const COPY: Record<ApiKeyEnvironment, { title: string; description: string; hint?: string }> = {
  live: {
    title: 'Create your first live key',
    description: 'Enable live sending, then create a production key.',
    hint: 'Need staging first? Switch to the Test tab — no live sending required.',
  },
  test: {
    title: 'Create your first test key',
    description: 'Use test keys for CI, staging, or local automation.',
  },
};

export function ApiKeysEmpty({
  environment,
  canManage,
  needsLiveSending,
  onCreate,
}: {
  environment: ApiKeyEnvironment;
  canManage: boolean;
  /** Live keys need live sending switched on first. */
  needsLiveSending: boolean;
  onCreate: () => void;
}) {
  const testId = `apikeys-empty-${environment}`;
  if (!canManage) {
    return <EmptyState art="door" testId={testId} title="No keys yet" description="Ask a workspace owner or admin to create one." />;
  }
  return (
    <EmptyState
      art="door"
      testId={testId}
      {...COPY[environment]}
      action={
        needsLiveSending ? (
          <EmptyStateButton to="/dashboard/smtp">Enable live sending</EmptyStateButton>
        ) : (
          <EmptyStateButton icon={Plus} onClick={onCreate}>
            Create {environment} key
          </EmptyStateButton>
        )
      }
    />
  );
}
