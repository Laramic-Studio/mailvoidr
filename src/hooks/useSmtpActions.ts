import { useSandboxMutations } from '@/hooks/useSandbox';
import { useSmtpCredentialMutations } from '@/hooks/useSmtpCredentials';
import { toastError, toastSuccess } from '@/lib/toast';

/** Runs an action and says how it went. Resolves to whether it worked. */
async function report<T extends { message?: string } | void>(action: () => Promise<T>, done: string, failed: string) {
  try {
    const result = await action();
    toastSuccess((result && result.message) || done);
    return true;
  } catch (error) {
    toastError(error, failed);
    return false;
  }
}

/** Turning SMTP on, and replacing its password. */
export function useSmtpActions() {
  const sandbox = useSandboxMutations();
  const live = useSmtpCredentialMutations();

  return {
    enableTest: () => report(async () => void (await sandbox.enable.mutateAsync()), 'Test SMTP is ready.', 'Could not turn on test SMTP.'),
    enablingTest: sandbox.enable.isPending,
    replaceTest: () => report(() => sandbox.regenerateCredentials.mutateAsync(), 'New username and password created.', 'Could not create new settings.'),
    replacingTest: sandbox.regenerateCredentials.isPending,
    enableLive: () => report(() => live.enable.mutateAsync(), 'Live sending is on.', 'Could not turn on live sending.'),
    enablingLive: live.enable.isPending,
    replaceLive: (id: string) => report(() => live.rotatePassword.mutateAsync(id), 'New password created.', 'Could not change the password.'),
    replacingLive: live.rotatePassword.isPending,
  };
}
