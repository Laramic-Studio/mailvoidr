import { usePlanFeature } from '@/hooks/useBilling';
import { useWorkspaces } from '@/hooks/useWorkspaces';

const MANAGERS = ['owner', 'admin', 'developer'];
const DELETERS = ['owner', 'admin'];

/** What you may do with webhooks here, by role and plan. The server has the last word. */
export function useWebhookAccess() {
  const role = useWorkspaces().currentWorkspace?.role;
  const included = usePlanFeature('webhooks');
  const canResend = usePlanFeature('webhook_replay');

  return {
    canManage: included && (!role || MANAGERS.includes(role)),
    canDelete: included && (!role || DELETERS.includes(role)),
    /** Whether the plan lets a delivery be sent again. */
    canResend,
  };
}
