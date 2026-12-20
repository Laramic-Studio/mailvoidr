import { toastError, toastSuccess } from '@/lib/toast';

/** Runs an action and says how it went. Resolves to whether it worked. */
export async function report<T extends { message?: string } | void>(action: () => Promise<T>, done: string, failed: string) {
  try {
    const result = await action();
    toastSuccess((result && result.message) || done);
    return true;
  } catch (error) {
    toastError(error, failed);
    return false;
  }
}
